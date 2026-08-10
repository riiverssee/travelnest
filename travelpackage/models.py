from django.db import models
from location.models import Location
from hotel.models import Hotel
# Create your models here.
class TravelPackage(models.Model):
    
    TRIP_TYPE = [
        ('adventure', 'Adventure'),
        ('relaxation', 'Relaxation'),
        ('cultural', 'Cultural'),
        ('honeymoon', 'Honeymoon'),
        ('family', 'Family'),
        ('pilgrimage', 'Pilgrimage'),
    ]

    # --- BASIC INFO ---
    name            = models.CharField(max_length=200)
    description     = models.TextField()
    trip_type       = models.CharField(max_length=50, choices=TRIP_TYPE)

    # --- RELATIONS ---
    location        = models.ForeignKey(Location, on_delete=models.SET_NULL, null=True, related_name='packages')
    hotel           = models.ForeignKey(Hotel, on_delete=models.SET_NULL, null=True, related_name='packages')

    # --- PRICING ---
    price           = models.DecimalField(max_digits=10, decimal_places=2)
    discount_price  = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)

    # --- DURATION ---
    total_nights    = models.IntegerField()
    total_days      = models.IntegerField()
    start_date      = models.DateField(null=True, blank=True)
    end_date        = models.DateField(null=True, blank=True)

    # --- AVAILABILITY ---
    max_group_size  = models.IntegerField(default=10)
    available_seats = models.IntegerField(default=10)

    # --- STATUS ---
    is_active       = models.BooleanField(default=True)
    is_featured     = models.BooleanField(default=False)

    # --- TIMESTAMPS ---
    created_at      = models.DateTimeField(auto_now_add=True)
    updated_at      = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} - {self.location}"


class PackageItinerary(models.Model):
    package     = models.ForeignKey(
                    TravelPackage,
                    on_delete=models.CASCADE,
                    related_name='itineraries'
                  )
    day_number  = models.IntegerField()
    title       = models.CharField(max_length=200)
    description = models.TextField()

    class Meta:
        ordering = ['day_number']

    def __str__(self):
        return f"Day {self.day_number} - {self.package.name}"
    
    # Add this class at the bottom of models.py

class PackageImage(models.Model):
    package = models.ForeignKey(
        TravelPackage,
        on_delete=models.CASCADE,
        related_name='images'
    )
    image = models.ImageField(upload_to='package_images/')

    def __str__(self):
        return f"Image for {self.package.name}"