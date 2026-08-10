from django.urls import path
from .views import(
    HotelDetailView,
    AdminHotelListView, HotelAddView,
    HotelEditView, HotelImageUploadView,HotelImageDeleteView
)

urlpatterns = [
    path("hotel-detail/<int:pk>/", HotelDetailView.as_view()),
    path("hotel-add/", HotelAddView.as_view()),
    path("hotel-edit/<int:pk>/", HotelEditView.as_view()),
    path('hotel-list/',AdminHotelListView.as_view()),  # admin
    path('hotel-images/<int:pk>/',HotelImageUploadView.as_view()), # admin
path('hotel-images/<int:pk>/delete/', HotelImageDeleteView.as_view()),
]
