from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.core.mail import send_mail
from django.conf import settings
from .models import ContactMessage
from .serializer import ContactMessageSerializer


class ContactMessageCreateView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ContactMessageSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=400)

        msg = serializer.save()

        # Notify admin
        try:
            send_mail(
                subject=f'New Contact: {msg.subject}',
                message=(
                    f'Name:    {msg.name}\n'
                    f'Email:   {msg.email}\n'
                    f'Phone:   {msg.phone}\n'
                    f'Subject: {msg.subject}\n\n'
                    f'Message:\n{msg.message}'
                ),
                from_email=settings.EMAIL_HOST_USER,
                recipient_list=[settings.EMAIL_HOST_USER],
                fail_silently=False,
            )
        except Exception as e:
            print(f"Email error: {e}")

        return Response({
            'message': 'Your message has been sent!'
        }, status=201)


class AdminContactMessagesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=403)
        messages = ContactMessage.objects.all()
        serializer = ContactMessageSerializer(messages, many=True)
        return Response(serializer.data)

class AdminMarkReadView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=403)
        try:
            msg = ContactMessage.objects.get(pk=pk)
            msg.is_read = True
            msg.save()
            return Response({'message': 'Marked as read'})
        except ContactMessage.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)