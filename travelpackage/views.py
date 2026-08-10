from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.db.models import Q
from .models import TravelPackage,PackageItinerary, PackageImage
from .serializer import (
    PackageListSerializer,
    PackageDetailSerializer,
    PackageFilterSerializer,
    PackageItinerarySerializer,
    PackageCreateSerializer,
    PackageImageSerializer
)


# ─────────────────────────────────────────
# 1. ALL PACKAGES
# ─────────────────────────────────────────

class PackageListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        packages = TravelPackage.objects.filter(is_active=True)

        if not packages.exists():
            return Response(
                {'message': 'No packages found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = PackageListSerializer(packages, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# 2. PACKAGE DETAIL
# ─────────────────────────────────────────

class PackageDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk):
        try:
            package = TravelPackage.objects.get(pk=pk, is_active=True)
        except TravelPackage.DoesNotExist:
            return Response(
                {'error': 'Package not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = PackageDetailSerializer(package)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# 3. PACKAGES BY LOCATION
# ─────────────────────────────────────────

class PackageByLocationView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, location_id):
        packages = TravelPackage.objects.filter(
            location=location_id,
            is_active=True
        )

        if not packages.exists():
            return Response(
                {'message': 'No packages found for this location'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = PackageFilterSerializer(packages, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# 4. PACKAGES BY TRIP TYPE
# ─────────────────────────────────────────

class PackageByTypeView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, trip_type):
        packages = TravelPackage.objects.filter(
            trip_type=trip_type,
            is_active=True
        )

        if not packages.exists():
            return Response(
                {'message': 'No packages found for this trip type'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = PackageFilterSerializer(packages, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# 5. PACKAGES BY BUDGET
# ─────────────────────────────────────────

class PackageByBudgetView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        min_price = request.query_params.get('min', 0)
        max_price = request.query_params.get('max', 999999)

        packages = TravelPackage.objects.filter(
            price__gte=min_price,
            price__lte=max_price,
            is_active=True
        )

        if not packages.exists():
            return Response(
                {'message': 'No packages found in this budget range'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = PackageFilterSerializer(packages, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# 6. SEARCH PACKAGES
# ─────────────────────────────────────────

class PackageSearchView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        keyword = request.query_params.get('q', '')

        if not keyword:
            return Response(
                {'error': 'Please provide a search keyword'},
                status=status.HTTP_400_BAD_REQUEST
            )

        packages = TravelPackage.objects.filter(
            Q(name__icontains=keyword) |
            Q(description__icontains=keyword) |
            Q(trip_type__icontains=keyword) |
            Q(location__city__icontains=keyword) |
            Q(location__country__icontains=keyword),
            is_active=True
        )

        if not packages.exists():
            return Response(
                {'message': 'No packages found'},
                status=status.HTTP_200_OK
            )

        serializer = PackageListSerializer(packages, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# 7. FILTER AND SORT PACKAGES
# ─────────────────────────────────────────

class PackageFilterView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        packages = TravelPackage.objects.filter(is_active=True)

        # filter by location
        location = request.query_params.get('location')
        if location:
            packages = packages.filter(location=location)

        # filter by trip type
        trip_type = request.query_params.get('trip_type')
        if trip_type:
            packages = packages.filter(trip_type=trip_type)

        # filter by budget
        min_price = request.query_params.get('min_price')
        max_price = request.query_params.get('max_price')
        if min_price:
            packages = packages.filter(price__gte=min_price)
        if max_price:
            packages = packages.filter(price__lte=max_price)

        # filter by duration
        total_days = request.query_params.get('total_days')
        if total_days:
            packages = packages.filter(total_days=total_days)

        # filter by featured
        is_featured = request.query_params.get('is_featured')
        if is_featured:
            packages = packages.filter(is_featured=True)

        # sorting
        sort_by = request.query_params.get('sort_by', 'created_at')
        order   = request.query_params.get('order', 'asc')

        if sort_by in ['price', 'total_days', 'created_at']:
            if order == 'desc':
                packages = packages.order_by(f'-{sort_by}')
            else:
                packages = packages.order_by(sort_by)

        if not packages.exists():
            return Response(
                {'message': 'No packages found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = PackageFilterSerializer(packages, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


# ─────────────────────────────────────────
# 8. FEATURED PACKAGES
# ─────────────────────────────────────────

class FeaturedPackageView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        packages = TravelPackage.objects.filter(
            is_featured=True,
            is_active=True
        )

        if not packages.exists():
            return Response(
                {'message': 'No featured packages found'},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = PackageListSerializer(packages, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

 
 
 # ─────────────────────────────────────────
# 9. ADMIN — All Packages including inactive
# ─────────────────────────────────────────
class AdminPackageListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        packages = TravelPackage.objects.all().order_by('-created_at')
        serializer = PackageDetailSerializer(packages, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
 
    
class PackageAddView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        serializer = PackageCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)




class PackageEditView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        try:
            package = TravelPackage.objects.get(pk=pk)
        except TravelPackage.DoesNotExist:
            return Response({'error': 'Package not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = PackageCreateSerializer(package, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        try:
            package = TravelPackage.objects.get(pk=pk)
        except TravelPackage.DoesNotExist:
            return Response({'error': 'Package not found'}, status=status.HTTP_404_NOT_FOUND)
        package.delete()
        return Response({'message': 'Package deleted'}, status=status.HTTP_200_OK)
   
   
   
class ItineraryAddView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        try:
            package = TravelPackage.objects.get(pk=pk)
        except TravelPackage.DoesNotExist:
            return Response({'error': 'Package not found'}, status=status.HTTP_404_NOT_FOUND)

        data = request.data.copy()
        data['package'] = package.id

        serializer = PackageItinerarySerializer(data=data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
   
    
    
class ItineraryEditView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        try:
            itinerary = PackageItinerary.objects.get(pk=pk)
        except PackageItinerary.DoesNotExist:
            return Response({'error': 'Itinerary not found'}, status=status.HTTP_404_NOT_FOUND)
        serializer = PackageItinerarySerializer(itinerary, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        try:
            itinerary = PackageItinerary.objects.get(pk=pk)
        except PackageItinerary.DoesNotExist:
            return Response({'error': 'Itinerary not found'}, status=status.HTTP_404_NOT_FOUND)
        itinerary.delete()
        return Response({'message': 'Itinerary deleted'}, status=status.HTTP_200_OK)
    
    
    
# Add this new view at the bottom
class PackageImageUploadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=403)
        try:
            package = TravelPackage.objects.get(pk=pk)
        except TravelPackage.DoesNotExist:
            return Response({'error': 'Package not found'}, status=404)

        images = request.FILES.getlist('images')
        if not images:
            return Response({'error': 'No images provided'}, status=400)

        created = []
        for image in images:
            pkg_image = PackageImage.objects.create(package=package, image=image)
            created.append(PackageImageSerializer(pkg_image).data)

        return Response({
            'message': 'Images uploaded',
            'images':  created
        }, status=201)


class PackageImageDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        if request.user.role != 'admin':
            return Response({'error': 'Access denied'}, status=403)
        try:
            import os
            image = PackageImage.objects.get(pk=pk)
            if image.image and os.path.exists(image.image.path):
                os.remove(image.image.path)
            image.delete()
            return Response({'message': 'Image deleted'}, status=200)
        except PackageImage.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)