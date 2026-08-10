from django.urls import path
from .views import  (
    PackageListView, PackageDetailView,
    PackageByLocationView, PackageByTypeView,
    PackageByBudgetView, PackageSearchView,
    PackageFilterView, FeaturedPackageView,
    AdminPackageListView, PackageAddView,
    PackageEditView, ItineraryAddView,
    ItineraryEditView,PackageImageUploadView, 
    PackageImageDeleteView
)

urlpatterns = [
    path('package-list/', PackageListView.as_view(), name='package-list'),
    path('package-detail/<int:pk>/', PackageDetailView.as_view(), name='package-detail'),
    path('package-location/<int:location_id>/', PackageByLocationView.as_view(), name='package-by-location'),
    path('package-type/<str:trip_type>/', PackageByTypeView.as_view(), name='package-by-type'),
    path('package-budget/', PackageByBudgetView.as_view(), name='package-by-budget'),
    path('package-search/', PackageSearchView.as_view(), name='package-search'),
    path('package-filter/', PackageFilterView.as_view(), name='package-filter'),
    path('package-featured/', FeaturedPackageView.as_view(), name='package-featured'),


  # admin
    path('package-admin-list/',                      AdminPackageListView.as_view()),
    path('package-add/',                            PackageAddView.as_view()),
    path('package-edit/<int:pk>/',                  PackageEditView.as_view()),
    path('package-itinerary-add/<int:pk>/',         ItineraryAddView.as_view()),
    path('package-itinerary-edit/<int:pk>/',        ItineraryEditView.as_view()),
    path('package-images/<int:pk>/upload/', PackageImageUploadView.as_view()),
    path('package-images/<int:pk>/delete/', PackageImageDeleteView.as_view()),


]



