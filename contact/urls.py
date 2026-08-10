from django.urls import path
from .views import ContactMessageCreateView, AdminContactMessagesView, AdminMarkReadView

urlpatterns = [
    path('send/',      ContactMessageCreateView.as_view()),
    path('admin/all/', AdminContactMessagesView.as_view()),
path('admin/<int:pk>/read/', AdminMarkReadView.as_view()),
]