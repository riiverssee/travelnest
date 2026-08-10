from django.contrib import admin

# Register your models here.
from .models import Hotel, HotelImage


class HotelImageInline(admin.TabularInline):
    model = HotelImage
    extra = 3  # shows 3 empty image upload fields by default


class HotelAdmin(admin.ModelAdmin):
    inlines = [HotelImageInline]


admin.site.register(Hotel, HotelAdmin)

admin.site.register(HotelImage)