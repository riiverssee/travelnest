from rest_framework import serializers
from .models import Location

class LocationListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = ['id','name','country','city','place_type', 'image' ,'is_active']  

class LocationDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = ['id','name','country','city','place_type','description',
                  'image','is_active','created_at','updated_at'] 
        

class LocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = [
            'id', 'name', 'country', 'city',
            'place_type', 'description', 'image',
            'is_active', 'created_at', 'updated_at'
        ]