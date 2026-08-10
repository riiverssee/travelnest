from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin,BaseUserManager
from django.db import models

# Create your models here.


class UserManager(BaseUserManager):

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email is required')
        
        email = self.normalize_email(email)  # rahul@Gmail.COM → rahul@gmail.com
        user = self.model(email=email, **extra_fields)
        user.set_password(password)          # hashes the password
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'admin')
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    
    objects = UserManager() 
    
    # --- CHOICES ---
    ROLE_CHOICES = [
        ('customer', 'Customer'),
        ('admin', 'Admin'),
    ]
    GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
        ('other', 'Other'),
    ]

    # --- BASIC IDENTITY (Both Admin & Customer) ---
    first_name      = models.CharField(max_length=50)
    last_name       = models.CharField(max_length=50)
    email           = models.EmailField(unique=True)
    phone_number    = models.CharField(max_length=15, unique=True)
    # --- ROLE & STATUS ---
    role            = models.CharField(max_length=20, choices=ROLE_CHOICES, default='customer')
    is_active       = models.BooleanField(default=True)
    is_verified     = models.BooleanField(default=False)
    is_staff        = models.BooleanField(default=False)

    # --- OTP ---
    otp_code        = models.CharField(max_length=6, null=True, blank=True)
    otp_created_at  = models.DateTimeField(null=True, blank=True)

    # --- FORGOT PASSWORD ---
    reset_password_token     = models.CharField(max_length=255, null=True, blank=True)
    reset_password_token_expiry  = models.DateTimeField(null=True, blank=True)

    # --- CUSTOMER PROFILE (null for admin) ---
    date_of_birth   = models.DateField(null=True, blank=True)
    gender          = models.CharField(max_length=10, choices=GENDER_CHOICES, null=True, blank=True)
    nationality     = models.CharField(max_length=50, null=True, blank=True)
    passport_number = models.CharField(max_length=20, null=True, blank=True)
    passport_expiry = models.DateField(null=True, blank=True)
    address         = models.TextField(null=True, blank=True)
    city            = models.CharField(max_length=50, null=True, blank=True)
    state           = models.CharField(max_length=50, null=True, blank=True)
    country         = models.CharField(max_length=50, null=True, blank=True)
    pincode         = models.CharField(max_length=10, null=True, blank=True)

    # --- TIMESTAMPS ---
    created_at      = models.DateTimeField(auto_now_add=True)
    updated_at      = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name', 'phone_number']

    def __str__(self):
        return f"{self.email} ({self.role})"