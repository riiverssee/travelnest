from .serializer import (
    SignupSerializer, LoginSerializer, SendOTPSerializer,
    VerifyOTPSerializer, ForgotPasswordSerializer,
    ResetPasswordSerializer, UserProfileSerializer
)
from .models import User
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import authenticate
from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone
import random
import uuid

from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum

# ─────────────────────────────────────────
# HELPER
# ─────────────────────────────────────────

def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access':  str(refresh.access_token),
    }


# ─────────────────────────────────────────
# 1. SIGNUP
# ─────────────────────────────────────────

class SignUpView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SignupSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user = serializer.save()

        # send welcome email
        try:
            send_mail(
                subject='Welcome to Travel Agency!',
                message=(
                    f'Hi {user.first_name},\n\n'
                    'Welcome! Your account has been created successfully.\n\n'
                    f'Email: {user.email}\n\n'
                    'You can now login and start booking your travel packages.\n\n'
                    'Travel Agency Team'
                ),
                from_email=settings.EMAIL_HOST_USER,
                recipient_list=[user.email],
                fail_silently=False,
            )
        except Exception:
            pass

        return Response({
            'message': 'Account created successfully',
            'tokens': get_tokens_for_user(user),
            'user': {
                'id': user.id,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'phone_number': user.phone_number,
                'role': user.role,
            }
        }, status=status.HTTP_201_CREATED)


# ─────────────────────────────────────────
# 2. LOGIN
# ─────────────────────────────────────────

class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user = serializer.validated_data['user']
        return Response({
            'message': 'Login successful',
            'tokens': get_tokens_for_user(user),
            'user': {
                'id': user.id,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'phone_number': user.phone_number,
                'role': user.role,
            }
        }, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# 3. LOGOUT
# ─────────────────────────────────────────

class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get('refresh')

        if not refresh_token:
            return Response(
                {'error': 'Refresh token is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except TokenError:
            return Response(
                {'error': 'Invalid or expired token'},
                status=status.HTTP_400_BAD_REQUEST
            )

        return Response(
            {'message': 'Logged out successfully'},
            status=status.HTTP_200_OK
        )


# ─────────────────────────────────────────
# 4. SEND OTP
# ─────────────────────────────────────────

class SendOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SendOTPSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        phone_number = serializer.validated_data['phone_number']
        user = User.objects.get(phone_number=phone_number)
        # check account is active
        if not user.is_active:
            return Response(
                {'error': 'Account is disabled'},
                status=status.HTTP_403_FORBIDDEN
            )

        # generate 6 digit otp
        otp = str(random.randint(100000, 999999))

        # save otp to user
        user.otp_code       = otp
        user.otp_created_at = timezone.now()
        user.save()

        # send otp via email (replace with SMS in production)
        try:
            send_mail(
                subject='Your OTP - Travel Agency',
                message=(
                    f'Hi {user.first_name},\n\n'
                    f'Your OTP is: {otp}\n\n'
                    'This OTP is valid for 10 minutes.\n\n'
                    'Travel Agency Team'
                ),
                from_email=settings.EMAIL_HOST_USER,
                recipient_list=[user.email],
                fail_silently=False,
            )
        except Exception:
            pass

        return Response(
            {'message': 'OTP sent successfully'},
            status=status.HTTP_200_OK
        )


# ─────────────────────────────────────────
# 5. VERIFY OTP
# ─────────────────────────────────────────

class VerifyOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user = serializer.validated_data['user']
     
        # mark user as verified
        user.is_verified  = True
        user.otp_code     = None
        user.otp_created_at = None
        user.save()

        return Response({
            'message': 'OTP verified successfully',
            'tokens': get_tokens_for_user(user),
            'user': {
                'id': user.id,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'phone_number': user.phone_number,
                'role': user.role,
            }
        }, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# 6. FORGOT PASSWORD
# ─────────────────────────────────────────

class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        email = serializer.validated_data['email']
        user = User.objects.get(email=email)

       
        # generate unique reset token
        token = str(uuid.uuid4())

        # save token and expiry (30 minutes)
        user.reset_password_token        = token
        user.reset_password_token_expiry = timezone.now() + timezone.timedelta(minutes=30)
        user.save()

        # send reset email
        reset_link = f"{settings.FRONTEND_URL}/reset-password?token={token}"
        try:
            send_mail(
                subject='Reset Your Password - Travel Agency',
                message=(
                    f'Hi {user.first_name},\n\n'
                    'Click the link below to reset your password:\n\n'
                    f'{reset_link}\n\n'
                    'This link is valid for 30 minutes.\n\n'
                    'If you did not request this, ignore this email.\n\n'
                    'Travel Agency Team'
                ),
                from_email=settings.EMAIL_HOST_USER,
                recipient_list=[user.email],
                fail_silently=False,
            )
        except Exception:
            pass

        return Response(
            {'message': 'Password reset link sent to your email'},
            status=status.HTTP_200_OK
        )


# ─────────────────────────────────────────
# 7. RESET PASSWORD
# ─────────────────────────────────────────

class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        print(request.data)
        serializer = ResetPasswordSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        serializer.save() 
        return Response(
            {'message': 'Password reset successfully'},
            status=status.HTTP_200_OK
        )


# ─────────────────────────────────────────
# 8. USER PROFILE - GET & UPDATE
# ─────────────────────────────────────────

class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserProfileSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request):
        serializer = UserProfileSerializer(
            request.user,
            data=request.data,
            partial=True
        )

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        return Response({
            'message': 'Profile updated successfully',
            'user': serializer.data
        }, status=status.HTTP_200_OK)
        

# ─────────────────────────────────────────
# ADMIN — DASHBOARD STATS
# ─────────────────────────────────────────
class AdminDashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=403)

        from booking.models import Booking, Payment
        from travelpackage.models import TravelPackage
        from django.utils import timezone
        from django.db.models import Sum, Count
        from django.db.models.functions import TruncMonth
        import json

        # Basic stats
        total_users    = User.objects.filter(role='customer').count()
        total_packages = TravelPackage.objects.filter(is_active=True).count()
        total_bookings = Booking.objects.count()
        total_revenue  = Payment.objects.filter(
            status='success'
        ).aggregate(Sum('amount'))['amount__sum'] or 0

        # Monthly bookings for last 6 months
        six_months_ago = timezone.now() - timezone.timedelta(days=180)
        monthly_bookings = (
            Booking.objects
            .filter(created_at__gte=six_months_ago)
            .annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(count=Count('id'))
            .order_by('month')
        )

        bookings_chart = [
            {
                'month': item['month'].strftime('%b %Y'),
                'bookings': item['count']
            }
            for item in monthly_bookings
        ]

        # Monthly revenue for last 6 months
        monthly_revenue = (
            Payment.objects
            .filter(status='success', created_at__gte=six_months_ago)
            .annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(total=Sum('amount'))
            .order_by('month')
        )

        revenue_chart = [
            {
                'month': item['month'].strftime('%b %Y'),
                'revenue': float(item['total'])
            }
            for item in monthly_revenue
        ]

        # Booking status breakdown
        status_data = [
            {'name': 'Booked',      'value': Booking.objects.filter(status='booked').count(),      'color': '#10b981'},
            {'name': 'Pending',     'value': Booking.objects.filter(status='pending').count(),     'color': '#f59e0b'},
            {'name': 'Cancelled',   'value': Booking.objects.filter(status='cancelled').count(),   'color': '#ef4444'},
            {'name': 'Rescheduled', 'value': Booking.objects.filter(status='rescheduled').count(), 'color': '#6366f1'},
        ]

        # Trip type popularity
        from django.db.models import F
        trip_type_data = (
            Booking.objects
            .values(trip_type=F('package__trip_type'))
            .annotate(count=Count('id'))
            .order_by('-count')
        )

        trip_chart = [
            {'type': item['trip_type'].title() if item['trip_type'] else 'Unknown',
             'bookings': item['count']}
            for item in trip_type_data
        ]

        return Response({
            'total_users':    total_users,
            'total_packages': total_packages,
            'total_bookings': total_bookings,
            'total_revenue':  float(total_revenue),
            'bookings_chart': bookings_chart,
            'revenue_chart':  revenue_chart,
            'status_data':    status_data,
            'trip_chart':     trip_chart,
        }, status=200)


# ─────────────────────────────────────────
# ADMIN — ALL USERS
# ─────────────────────────────────────────
class AdminUsersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)

        users = User.objects.all().order_by('-created_at')
        serializer = UserProfileSerializer(users, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# ADMIN — BLOCK/UNBLOCK USER
# ─────────────────────────────────────────
class AdminBlockUserView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)

        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        # toggle active status
        user.is_active = not user.is_active
        user.save()

        return Response({
            'message': f"User {'blocked' if not user.is_active else 'unblocked'} successfully",
            'is_active': user.is_active
        }, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# ADMIN — DELETE USER
# ─────────────────────────────────────────
class AdminDeleteUserView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)

        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        user.delete()
        return Response({'message': 'User deleted successfully'}, status=status.HTTP_200_OK)
    
    
