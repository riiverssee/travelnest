from rest_framework import serializers
from .models import TravelPackage, PackageItinerary, PackageImage  # ← add PackageImage
from hotel.serializer import HotelDetailSerializer


class PackageImageSerializer(serializers.ModelSerializer):  # ← NEW
    class Meta:
        model  = PackageImage
        fields = ['id', 'image']


class PackageItinerarySerializer(serializers.ModelSerializer):
    class Meta:
        model  = PackageItinerary
        fields = ['id', 'package', 'day_number', 'title', 'description']


class PackageListSerializer(serializers.ModelSerializer):
    location_name = serializers.CharField(source='location.name', read_only=True)
    location      = serializers.PrimaryKeyRelatedField(read_only=True)
    images        = PackageImageSerializer(many=True, read_only=True)  # ← NEW

    class Meta:
        model  = TravelPackage
        fields = [
            'id', 'name', 'description', 'trip_type',
            'location', 'location_name', 'hotel',
            'price', 'discount_price', 'total_days',
            'total_nights', 'is_featured', 'is_active',
            'available_seats', 'max_group_size',
            'start_date', 'end_date',
            'images',  # ← NEW
        ]


class PackageFilterSerializer(serializers.ModelSerializer):
    location_name = serializers.CharField(source='location.name', read_only=True)
    location      = serializers.PrimaryKeyRelatedField(read_only=True)
    images        = PackageImageSerializer(many=True, read_only=True)  # ← NEW

    class Meta:
        model  = TravelPackage
        fields = [
            'id', 'name', 'location', 'location_name',
            'hotel', 'price', 'discount_price',
            'total_nights', 'total_days',
            'max_group_size', 'available_seats',
            'images',  # ← NEW
        ]


class PackageDetailSerializer(serializers.ModelSerializer):
    itineraries  = PackageItinerarySerializer(many=True, read_only=True)
    hotel_detail = HotelDetailSerializer(source='hotel', read_only=True)
    images       = PackageImageSerializer(many=True, read_only=True)  # ← NEW

    class Meta:
        model  = TravelPackage
        fields = [
            'id', 'name', 'description', 'trip_type',
            'location', 'hotel', 'price', 'discount_price',
            'total_nights', 'total_days', 'max_group_size',
            'available_seats', 'start_date', 'end_date',
            'is_active', 'is_featured',
            'created_at', 'updated_at',
            'itineraries', 'hotel_detail',
            'images',  # ← NEW
        ]


class PackageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model  = TravelPackage
        fields = [
            'name', 'description', 'trip_type',
            'location', 'hotel', 'price', 'discount_price',
            'total_nights', 'total_days', 'max_group_size',
            'available_seats', 'start_date', 'end_date',
            'is_active', 'is_featured'
        ]