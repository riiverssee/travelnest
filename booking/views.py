import razorpay
import hmac
import hashlib
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from .models import Booking, Payment
from .serializer import BookingSerializer, PaymentSerializer
from travelpackage.models import TravelPackage
from rest_framework.permissions import IsAdminUser
from django.core.mail import send_mail
from django.conf import settings

# initialize razorpay client
client = razorpay.Client(
    auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
)


# ─────────────────────────────────────────
# 1. BOOK A PACKAGE
# ─────────────────────────────────────────

class BookPackageView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        package_id     = request.data.get('package_id')
        num_travellers = request.data.get('num_travellers', 1)
        travel_date    = request.data.get('travel_date')

        if not package_id:
            return Response(
                {'error': 'package_id is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # check package exists and is active
        try:
            package = TravelPackage.objects.get(id=package_id, is_active=True)
        except TravelPackage.DoesNotExist:
            return Response(
                {'error': 'Package not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        # check available seats
        if package.available_seats < int(num_travellers):
            return Response(
                {'error': 'Not enough seats available'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # check if user already booked this package
        already_booked = Booking.objects.filter(
            user=request.user,
            package=package,
            status__in=['pending', 'booked']
        ).exists()

        if already_booked:
            return Response(
                {'error': 'You have already booked this package'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # create booking
        booking = Booking.objects.create(
            user=request.user,
            package=package,
            num_travellers=num_travellers,
            travel_date=travel_date,
            status='pending'
        )


        serializer = BookingSerializer(booking)
        return Response({
            'message':    'Package booked! Proceed to payment.',
            'booking':    serializer.data,
            'booking_id': booking.id,
        }, status=status.HTTP_201_CREATED)


# ─────────────────────────────────────────
# 2. MY BOOKINGS
# ─────────────────────────────────────────

class MyBookingsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        bookings = Booking.objects.filter(
            user=request.user
        ).order_by('-created_at')

        serializer = BookingSerializer(bookings, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# 3. BOOKING DETAIL
# ─────────────────────────────────────────

class BookingDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, booking_id):
        try:
            booking = Booking.objects.get(
                id=booking_id,
                user=request.user
            )
        except Booking.DoesNotExist:
            return Response(
                {'error': 'Booking not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = BookingSerializer(booking)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# 4. CANCEL BOOKING
# ─────────────────────────────────────────

class CancelBookingView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, booking_id):
        try:
            booking = Booking.objects.get(
                id=booking_id,
                user=request.user
            )
        except Booking.DoesNotExist:
            return Response(
                {'error': 'Booking not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        if booking.status == 'cancelled':
            return Response(
                {'error': 'Booking is already cancelled'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # restore available seats
        package = booking.package
        package.available_seats += booking.num_travellers
        package.save()

        booking.status = 'cancelled'
        booking.save()

        return Response(
            {'message': 'Booking cancelled successfully'},
            status=status.HTTP_200_OK
        )



# ─────────────────────────────────────────
# 6. BOOKING STATS
# ─────────────────────────────────────────

class BookingStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        bookings = Booking.objects.filter(user=request.user)

        stats = {
            'total':       bookings.count(),
            'booked':      bookings.filter(status='booked').count(),
            'pending':     bookings.filter(status='pending').count(),
            'cancelled':   bookings.filter(status='cancelled').count(),
        }
        return Response(stats, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# 7. CREATE PAYMENT ORDER
# ─────────────────────────────────────────

class CreatePaymentOrderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, booking_id):
        try:
            booking = Booking.objects.get(
                id=booking_id,
                user=request.user,
                status='pending'
            )
        except Booking.DoesNotExist:
            return Response(
                {'error': 'Booking not found or already paid'},
                status=status.HTTP_404_NOT_FOUND
            )

        # amount in paise (₹500 = 50000 paise)
        amount_in_paise = int(booking.package.price * 100)

        # create razorpay order
        razorpay_order = client.order.create({
            'amount':   amount_in_paise,
            'currency': 'INR',
            'receipt':  f'booking_{booking.id}',
            'notes': {
                'booking_id': booking.id,
                'user_id':    request.user.id,
                'package':    booking.package.name,
            }
        })

        # save payment record
        Payment.objects.create(
            user=request.user,
            booking=booking,
            razorpay_order_id=razorpay_order['id'],
            amount=booking.package.price,
            status='created'
        )

        return Response({
            'order_id':   razorpay_order['id'],
            'amount':     amount_in_paise,
            'currency':   'INR',
            'key_id':     settings.RAZORPAY_KEY_ID,
            'booking_id': booking.id,
            'user_name':  f"{request.user.first_name} {request.user.last_name}",
            'user_email': request.user.email,
        }, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# 8. VERIFY PAYMENT
# ─────────────────────────────────────────

class VerifyPaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        razorpay_order_id   = request.data.get('razorpay_order_id')
        razorpay_payment_id = request.data.get('razorpay_payment_id')
        razorpay_signature  = request.data.get('razorpay_signature')

        if not all([razorpay_order_id, razorpay_payment_id, razorpay_signature]):
            return Response(
                {'error': 'Missing payment details'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            payment = Payment.objects.get(
                razorpay_order_id=razorpay_order_id,
                user=request.user
            )
        except Payment.DoesNotExist:
            return Response(
                {'error': 'Payment record not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        # verify signature
        try:
            message = f"{razorpay_order_id}|{razorpay_payment_id}"
            generated_signature = hmac.new(
                settings.RAZORPAY_KEY_SECRET.encode(),
                message.encode(),
                hashlib.sha256
            ).hexdigest()

            signature_valid = hmac.compare_digest(
                generated_signature,
                razorpay_signature
            )
        except Exception:
            signature_valid = False

        if not signature_valid:
            payment.status = 'failed'
            payment.save()
            return Response(
                {'error': 'Payment verification failed'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # payment genuine
        payment.razorpay_payment_id = razorpay_payment_id
        payment.razorpay_signature  = razorpay_signature
        payment.status              = 'success'
        payment.save()

        # update booking status
        booking        = payment.booking
        booking.status = 'booked'
        booking.save()
        
        try:
            send_mail(
        subject='Booking Confirmed — TravelNest 🎉',
        message=(
            f'Hi {request.user.first_name},\n\n'
            f'Your booking is CONFIRMED!\n\n'
            f'━━━━━━━━━━━━━━━━━━━━━━\n'
            f'Booking ID:   #{booking.id}\n'
            f'Package:      {booking.package.name}\n'
            f'Travel Date:  {booking.travel_date}\n'
            f'Travellers:   {booking.num_travellers}\n'
            f'Amount Paid:  ₹{payment.amount}\n'
            f'Payment ID:   {razorpay_payment_id}\n'
            f'━━━━━━━━━━━━━━━━━━━━━━\n\n'
            f'Our team will contact you 48 hours before departure.\n\n'
            f'Thank you for choosing TravelNest!\n'
            f'Team TravelNest'
        ),
        from_email=settings.EMAIL_HOST_USER,
        recipient_list=[request.user.email],
        fail_silently=False,
    )
        except Exception as e:
            print(f"Email error: {e}")
            
        # reduce available seats
        package = booking.package
        package.available_seats -= booking.num_travellers 
        package.save()

        return Response({
            'message':    'Payment successful! Booking confirmed',
            'booking_id': booking.id,
            'status':     'booked',
            'package':    booking.package.name,
        }, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# 9. PAYMENT FAILED
# ─────────────────────────────────────────

class PaymentFailedView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        order_id = request.data.get('razorpay_order_id')

        try:
            payment = Payment.objects.get(
                razorpay_order_id=order_id,
                user=request.user
            )
            payment.status = 'failed'
            payment.save()
        except Payment.DoesNotExist:
            pass

        return Response(
            {'message': 'Payment marked as failed'},
            status=status.HTTP_200_OK
        )


class UpdateBookingStatusView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, booking_id):
        try:
            booking = Booking.objects.get(id=booking_id)
        except Booking.DoesNotExist:
            return Response(
                {'error': 'Booking not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        new_status = request.data.get('status')
        valid_statuses = ['pending', 'booked', 'cancelled']

        if new_status not in valid_statuses:
            return Response(
                {'error': f'Invalid status. Choose from: {valid_statuses}'},
                status=status.HTTP_400_BAD_REQUEST
            )

        booking.status = new_status
        booking.save()

        return Response(
            {'message': f'Booking status updated to {new_status}'},
            status=status.HTTP_200_OK
        )
        

class AdminBookingsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        bookings = Booking.objects.all().order_by('-created_at')
        serializer = BookingSerializer(bookings, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class AdminUpdateBookingStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        try:
            booking = Booking.objects.get(pk=pk)
        except Booking.DoesNotExist:
            return Response({'error': 'Booking not found'}, status=status.HTTP_404_NOT_FOUND)
        new_status = request.data.get('status')
        if not new_status:
            return Response({'error': 'Status is required'}, status=status.HTTP_400_BAD_REQUEST)
        booking.status = new_status
        booking.save()
        return Response({'message': 'Status updated'}, status=status.HTTP_200_OK)


class AdminPaymentsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        payments = Payment.objects.all().order_by('-created_at')
        serializer = PaymentSerializer(payments, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)