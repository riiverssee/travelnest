from django.db import models

# Create your models here.

class Hotel(models.Model):

    STAR_CHOICES = [
        (1, '1 Star'),
        (2, '2 Star'),
        (3, '3 Star'),
        (4, '4 Star'),
        (5, '5 Star'),
    ]

    # --- BASIC INFO ---
    name        = models.CharField(max_length=100)
    description = models.TextField(null=True, blank=True)
    star_rating = models.IntegerField(choices=STAR_CHOICES, default=3)
    location    = models.ForeignKey('location.Location', on_delete=models.SET_NULL, null=True, related_name='hotels')

    # --- CONTACT ---
    address     = models.TextField()
    phone       = models.CharField(max_length=15, null=True, blank=True)
    email       = models.EmailField(null=True, blank=True)
    website     = models.URLField(null=True, blank=True)
    
   # --- AMENITIES ---
    has_wifi        = models.BooleanField(default=False)
    has_pool        = models.BooleanField(default=False)
    has_gym         = models.BooleanField(default=False)
    has_spa         = models.BooleanField(default=False)
    has_restaurant  = models.BooleanField(default=False)
    has_parking     = models.BooleanField(default=False)
    has_ac          = models.BooleanField(default=False)

    # --- STATUS ---
    is_active   = models.BooleanField(default=True)

    # --- TIMESTAMPS ---
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} ({self.star_rating} Star)"
 
    
class HotelImage(models.Model):
    hotel = models.ForeignKey(Hotel, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='hotel_images/')

    def __str__(self):
        return f"Image for {self.hotel.name}"