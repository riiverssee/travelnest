from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import LocationDetailsView,LocationEditView,LocationListView,AdminLocationListView

urlpatterns = [
    path("location-list/", LocationListView.as_view()),
    path("location-detail/<int:pk>/", LocationDetailsView.as_view()),
    path("location-edit/<int:pk>/", LocationEditView.as_view()),
    path('admin/locations/',        AdminLocationListView.as_view()),   # admin all

]