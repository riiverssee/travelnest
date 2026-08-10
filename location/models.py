from django.db import models
from django.utils.text import slugify  

# Create your models here.

class Location(models.Model):

  
    PLACE_TYPE_CHOICES = [
        ('beach',    'Beach'),
        ('mountain', 'Mountain'),
        ('desert',   'Desert'),
        ('forest',   'Forest'),
        ('island',   'Island'),
        ('urban',    'Urban'),      # replaced 'city' — city is not a terrain type
        ('rural',    'Rural'),      # added for completeness
        ('heritage', 'Heritage'),   # common for travel agencies
    ]
    name        = models.CharField(max_length=100)
    slug  = models.SlugField(max_length=150, unique=True, blank=True) 
    country     = models.CharField(max_length=50)
    city        = models.CharField(max_length=50)
    place_type  = models.CharField(max_length=50, choices=PLACE_TYPE_CHOICES, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    image       = models.ImageField(upload_to='locations/', null=True, blank=True)
    is_active   = models.BooleanField(default=True)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name}, {self.city}, {self.country}"
    
    def save(self, *args, **kwargs):
        if not self.slug:                                    # only generate if slug is empty
            self.slug = slugify(f"{self.name}-{self.city}") # "Baga Beach" + "Goa" → "baga-beach-goa"
        super().save(*args, **kwargs)