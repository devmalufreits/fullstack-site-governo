from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import RegisterViewSet, InscriptionViewSet

router = DefaultRouter()
router.register(r'register', RegisterViewSet, basename='register')
router.register(r'inscriptions', InscriptionViewSet, basename='inscriptions')

urlpatterns = [
    path('', include(router.urls)),
]
