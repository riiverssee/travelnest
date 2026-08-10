# serializers.py

from rest_framework import serializers
from .models import User
from django.utils import timezone


# ─────────────────────────────────────────
# 1. SIGNUP
# ─────────────────────────────────────────
class SignupSerializer(serializers.ModelSerializer):

    password         = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            'first_name',
            'last_name',
            'email',
            'phone_number',
            'password',
            'confirm_password',
        ]

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError('Email already registered')
        return value

    def validate_phone_number(self, value):
        if User.objects.filter(phone_number=value).exists():
            raise serializers.ValidationError('Phone number already registered')
        return value

    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError('Passwords do not match')
        return data

    def create(self, validated_data):
        validated_data.pop('confirm_password')
        user = User.objects.create_user(
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data['first_name'],
            last_name=validated_data['last_name'],
            phone_number=validated_data['phone_number'],
        )
        return user


# ─────────────────────────────────────────
# 2. LOGIN (email & password)
# ─────────────────────────────────────────
class LoginSerializer(serializers.Serializer):

    email    = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        email    = data.get('email')
        password = data.get('password')

        # check user exists
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise serializers.ValidationError('Invalid email or password')

        # check password correct
        if not user.check_password(password):
            raise serializers.ValidationError('Invalid email or password')

        # check account is active
        if not user.is_active:
            raise serializers.ValidationError('Account is disabled')

        # check account is verified
        if not user.is_verified and user.role != 'admin':
            raise serializers.ValidationError('Please verify your account first')

        data['user'] = user
        return data


# ─────────────────────────────────────────
# 3. LOGIN WITH OTP - STEP 1 (send otp)
# ─────────────────────────────────────────
class SendOTPSerializer(serializers.Serializer):

    phone_number = serializers.CharField()

    def validate_phone_number(self, value):
        if not User.objects.filter(phone_number=value).exists():
            raise serializers.ValidationError('No account found with this phone number')
        return value


# ─────────────────────────────────────────
# 4. LOGIN WITH OTP - STEP 2 (verify otp)
# ─────────────────────────────────────────
class VerifyOTPSerializer(serializers.Serializer):

    phone_number = serializers.CharField()
    otp_code     = serializers.CharField(max_length=6)

    def validate(self, data):
        phone_number = data.get('phone_number')
        otp_code     = data.get('otp_code')

        # check user exists
        try:
            user = User.objects.get(phone_number=phone_number)
        except User.DoesNotExist:
            raise serializers.ValidationError('No account found with this phone number')

        # check otp matches
        if user.otp_code != otp_code:
            raise serializers.ValidationError('Invalid OTP')

        # check otp not expired (valid for 10 minutes)
        otp_age = timezone.now() - user.otp_created_at
        if otp_age.total_seconds() > 600:
            raise serializers.ValidationError('OTP has expired')

        # check account is active
        if not user.is_active:
            raise serializers.ValidationError('Account is disabled')

        data['user'] = user
        return data


# ─────────────────────────────────────────
# 5. FORGOT PASSWORD - STEP 1 (send reset link)
# ─────────────────────────────────────────
class ForgotPasswordSerializer(serializers.Serializer):

    email = serializers.EmailField()

    def validate_email(self, value):
        if not User.objects.filter(email=value).exists():
            raise serializers.ValidationError('No account found with this email')
        return value


# ─────────────────────────────────────────
# 6. FORGOT PASSWORD - STEP 2 (reset password)
# ─────────────────────────────────────────
class ResetPasswordSerializer(serializers.Serializer):

    reset_password_token = serializers.CharField()
    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError('Passwords do not match')

        try:
            user = User.objects.get(reset_password_token=data['reset_password_token'])
        except User.DoesNotExist:
            raise serializers.ValidationError('Invalid reset token')

        if timezone.now() > user.reset_password_token_expiry:
            raise serializers.ValidationError('Reset link has expired')

        data['user'] = user
        return data

     # only ONE save method ✅
    def save(self):
        user = self.validated_data['user']
        user.set_password(self.validated_data['password'])
        user.reset_password_token        = None
        user.reset_password_token_expiry = None
        user.save()
    


# ─────────────────────────────────────────
# 7. USER PROFILE (retrieve & update)
# ─────────────────────────────────────────
class UserProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            'id',
            'first_name',
            'last_name',
            'email',
            'phone_number',
            'date_of_birth',
            'gender',
            'nationality',
            'passport_number',
            'passport_expiry',
            'address',
            'city',
            'state',
            'country',
            'pincode',
            'role',
            'is_verified',
            'created_at',
             'is_active'
        ]
        read_only_fields = ['email', 'role', 'is_verified', 'created_at']