from django.shortcuts import render
from io import BytesIO
from django.http import HttpResponse
from django.contrib.auth import get_user_model
from rest_framework import status, permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import EmailTokenObtainPairSerializer, RegisterSerializer, InscriptionSerializer
from .models import Inscription

User = get_user_model()

class AllowAnyForRegistration(permissions.BasePermission):
    def has_permission(self, request, view):
        return True

class RegisterViewSet(viewsets.GenericViewSet):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAnyForRegistration]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({"id": user.id, "username": user.username, "email": user.email}, status=status.HTTP_201_CREATED)

class IsAdminOrOwner(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.is_authenticated and (request.user.is_staff or getattr(request.user, 'role', 'user') == 'admin'):
            return True
        return obj.user_id == request.user.id

class InscriptionViewSet(viewsets.ModelViewSet):
    serializer_class = InscriptionSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminOrOwner]

    def get_queryset(self):
        user = self.request.user
        qs = Inscription.objects.all().order_by('-created_at')
        if user.is_authenticated and (user.is_staff or getattr(user, 'role', 'user') == 'admin'):
            city = self.request.query_params.get('city')
            cpf = self.request.query_params.get('cpf')
            if city:
                qs = qs.filter(city__icontains=city)
            if cpf:
                qs = qs.filter(cpf__icontains=cpf)
            return qs
        return qs.filter(user=user)


class EmailTokenObtainPairView(TokenObtainPairView):
    serializer_class = EmailTokenObtainPairSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['get'], url_path='pdf')
    def pdf(self, request, pk=None):
        inscription = self.get_object()

        buffer = BytesIO()
        p = canvas.Canvas(buffer, pagesize=A4)
        width, height = A4

        y = height - 50
        p.setFont("Helvetica-Bold", 14)
        p.drawString(50, y, "Inscrição - Programa Social")
        y -= 30
        p.setFont("Helvetica", 11)

        fields = [
            ("Nome", inscription.full_name),
            ("CPF", inscription.cpf),
            ("Telefone", inscription.phone),
            ("E-mail", inscription.email or ""),
            ("Endereço", f"{inscription.street}, {inscription.number} - {inscription.district} - {inscription.city}/{inscription.state} - CEP {inscription.cep}"),
            ("Renda", f"R$ {inscription.individual_income}"),
            ("Moradia", inscription.housing_type),
        ]

        for label, value in fields:
            if y < 80:
                p.showPage()
                y = height - 50
                p.setFont("Helvetica", 11)
            p.drawString(50, y, f"{label}: {value}")
            y -= 18

        p.showPage()
        p.save()
        buffer.seek(0)

        response = HttpResponse(buffer.read(), content_type='application/pdf')
        response['Content-Disposition'] = f'inline; filename="inscription_{inscription.id}.pdf"'
        return response

# Create your views here.
