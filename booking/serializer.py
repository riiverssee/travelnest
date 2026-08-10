from rest_framework import serializers
from travelpackage.models import TravelPackage
from .models import Booking, Payment


class PackageNestedSerializer(serializers.ModelSerializer):
    class Meta:
        model  = TravelPackage
        fields = ['id', 'name', 'price']


class BookingSerializer(serializers.ModelSerializer):
    package    = PackageNestedSerializer(read_only=True)
    package_id = serializers.PrimaryKeyRelatedField(
        queryset=TravelPackage.objects.all(),
        source='package',
        write_only=True
    )

    class Meta:
        model  = Booking
        fields = [
            'id', 'user', 'package', 'package_id',
            'status', 'num_travellers', 'travel_date',
             'created_at'
        ]
        read_only_fields = ['user', 'status','created_at']


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Payment
        fields = [
            'id', 'user', 'booking', 'razorpay_order_id',
            'razorpay_payment_id', 'razorpay_signature',
            'amount', 'status', 'created_at'
        ]
        read_only_fields = [
            'user', 'razorpay_payment_id',
            'razorpay_signature', 'status', 'created_at'
        ]