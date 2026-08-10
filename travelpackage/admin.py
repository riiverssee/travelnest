from django.contrib import admin

# Register your models here.
from .models import TravelPackage,PackageItinerary

admin.site.register(TravelPackage)
admin.site.register(PackageItinerary)