from django.shortcuts import render
from .serializer import LocationDetailsSerializer,LocationListSerializer,LocationSerializer
from .models import Location
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated,AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
# Create your views here.

class LocationListView(APIView):
   
    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated()]
        return [AllowAny()]

    def get(self, request):
        locations = Location.objects.filter(is_active=True)
        serializer = LocationListSerializer(locations,many = True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    def post(self, request):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        serializer = LocationSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
  
  
    
class LocationDetailsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request,pk):
        try:
            location = Location.objects.get(pk=pk,is_active=True)
        except Location.DoesNotExist:
            return Response({'error': 'Location not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = LocationDetailsSerializer(location)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# ADMIN — All locations (including inactive)
# GET /api/location/admin/locations/
# ─────────────────────────────────────────
class AdminLocationListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response(
                {'error': 'Access denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        # admin sees ALL locations including inactive
        locations = Location.objects.all().order_by('-created_at')
        serializer = LocationListSerializer(locations, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    

class LocationEditView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        try:
            location = Location.objects.get(pk=pk)
        except Location.DoesNotExist:
            return Response({'error': 'Location not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = LocationSerializer(location, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        try:
            location = Location.objects.get(pk=pk)
        except Location.DoesNotExist:
            return Response({'error': 'Location not found'}, status=status.HTTP_404_NOT_FOUND)
        location.delete()
        return Response({'message': 'Location deleted'}, status=status.HTTP_200_OK)