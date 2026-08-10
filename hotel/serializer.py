from rest_framework import serializers
from .models import Hotel,HotelImage


class HotelImageSerializer(serializers.ModelSerializer):
    class Meta:
        model  = HotelImage
        fields = ['id', 'image']


# For listing hotels — less fields
class HotelListSerializer(serializers.ModelSerializer):
    images = HotelImageSerializer(many=True, read_only=True)

    class Meta:
        model  = Hotel
        fields = [
            'id', 'name', 'star_rating', 'location',
            'address', 'phone', 'email', 'website',
            'description',
            'has_wifi', 'has_pool', 'has_gym', 'has_spa',
            'has_restaurant', 'has_parking', 'has_ac',
            'is_active', 'images'
        ]



class HotelDetailSerializer(serializers.ModelSerializer):
    images = HotelImageSerializer(many=True, read_only=True)  # ← nested
    class Meta:
        model = Hotel
        fields = ['id','name','description','star_rating','address'
                  ,'phone','email','website','has_wifi','has_pool'
                  ,'has_gym','has_spa','has_restaurant','has_parking'
                  ,'has_ac','is_active','created_at','updated_at','images']

 

# For create/edit — no images (images uploaded separately)
class HotelCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Hotel
        fields = [
            'name', 'description', 'star_rating',
            'location', 'address', 'phone', 'email', 'website',
            'has_wifi', 'has_pool', 'has_gym', 'has_spa',
            'has_restaurant', 'has_parking', 'has_ac', 'is_active'
        ]