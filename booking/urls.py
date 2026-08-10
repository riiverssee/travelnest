from django.urls import path, include
from .views import (
    BookPackageView,
    MyBookingsView,
    BookingDetailView,
    CancelBookingView,
    UpdateBookingStatusView,  # add this
    BookingStatsView,
    CreatePaymentOrderView,
    VerifyPaymentView,
    PaymentFailedView, 
    AdminBookingsView,
    AdminUpdateBookingStatusView,
    AdminPaymentsView
)

urlpatterns = [
        path('', MyBookingsView.as_view(), name='my-bookings'),
        path('book/', BookPackageView.as_view(), name='book-package'),
        path('<int:booking_id>/', BookingDetailView.as_view(), name='booking-detail'),
        path('<int:booking_id>/cancel/', CancelBookingView.as_view(), name='cancel-booking'),
        path('<int:booking_id>/status/', UpdateBookingStatusView.as_view(), name='update-booking-status'),  # admin
        path('stats/', BookingStatsView.as_view(), name='booking-stats'),
        path('payments-create/<int:booking_id>/', CreatePaymentOrderView.as_view(), name='create-payment'),
        path('payments-verify/', VerifyPaymentView.as_view(), name='verify-payment'),
        path('payments-failed/', PaymentFailedView.as_view(), name='payment-failed'),
        
         # admin
        path('admin/all/',                  AdminBookingsView.as_view()),
        path('admin/<int:pk>/status/',      AdminUpdateBookingStatusView.as_view()),
        path('admin/payments/',             AdminPaymentsView.as_view()),
        ]