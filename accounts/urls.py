from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import *



urlpatterns = [
    path('signup/',SignUpView.as_view()),
    path('login/',           LoginView.as_view()),          # POST
    path('logout/',          LogoutView.as_view()),         # POST
    path('sendotp/',SendOTPView.as_view()),
    path('verifyotp/',VerifyOTPView.as_view()),
    path('profile/update/',  UserProfileView.as_view()),  # PATCH
    path('token/refresh/',   TokenRefreshView.as_view()),   # POST
    path('forgot-password/', ForgotPasswordView.as_view()), # POST — send OTP
    path('reset-password/',  ResetPasswordView.as_view()),  # POST — verify OTP + new password
   
    
    path('admin/stats/',                 AdminDashboardStatsView.as_view()),
    path('admin/users/',                 AdminUsersView.as_view()),
    path('admin/users/<int:pk>/block/',  AdminBlockUserView.as_view()),
    path('admin/users/<int:pk>/',        AdminDeleteUserView.as_view()),

]
