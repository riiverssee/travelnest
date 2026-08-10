from django.shortcuts import render
import os
from .models import Hotel,HotelImage
from .serializer import HotelDetailSerializer,HotelImageSerializer,HotelCreateSerializer,HotelListSerializer
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny,IsAuthenticated

# Create your views here.

class HotelDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request,pk):
        try:
            hotel = Hotel.objects.get(pk=pk,is_active=True)
        except Hotel.DoesNotExist: 
            return Response({'error': 'Hotel not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = HotelDetailSerializer(hotel)
        return Response(serializer.data, status=status.HTTP_200_OK)
  
# ADMIN — All Hotels including inactive
# GET /api/hotel/admin/hotels/
# ─────────────────────────────────────────
class AdminHotelListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response(
                {'error': 'Access denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        hotels = Hotel.objects.all().order_by('-created_at')
        serializer = HotelListSerializer(hotels, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class HotelAddView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        serializer = HotelCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    

class HotelEditView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        try:
            hotel = Hotel.objects.get(pk=pk)
        except Hotel.DoesNotExist:
            return Response({'error': 'Hotel not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = HotelCreateSerializer(hotel, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        try:
            hotel = Hotel.objects.get(pk=pk)
        except Hotel.DoesNotExist:
            return Response({'error': 'Hotel not found'}, status=status.HTTP_404_NOT_FOUND)
        hotel.delete()
        return Response({'message': 'Hotel deleted'}, status=status.HTTP_200_OK)
  
  
# POST /api/hotel/hotels/<pk>/images/
# ─────────────────────────────────────────
class HotelImageUploadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != 'admin':
            return Response(
                {'error': 'Access denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            hotel = Hotel.objects.get(pk=pk)
        except Hotel.DoesNotExist:
            return Response(
                {'error': 'Hotel not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        # request.FILES.getlist → get multiple uploaded files
        images = request.FILES.getlist('images')
        if not images:
            return Response(
                {'error': 'No images provided'},
                status=status.HTTP_400_BAD_REQUEST
            )
        created = []
        for image in images:
            hotel_image = HotelImage.objects.create(hotel=hotel, image=image)
            created.append(HotelImageSerializer(hotel_image).data)

        return Response(
            {'message': 'Images uploaded', 'images': created},
            status=status.HTTP_201_CREATED
        )
        

class HotelImageDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=403)
        try:
            image = HotelImage.objects.get(pk=pk)
            # ✅ Delete actual file from disk too
            if image.image:
                if os.path.exists(image.image.path):
                    os.remove(image.image.path)
            image.delete()
            return Response({'message': 'Image deleted'}, status=200)
        except HotelImage.DoesNotExist:
            return Response({'error': 'Image not found'}, status=404)