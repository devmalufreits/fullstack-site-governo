from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    ROLE_CHOICES = (
        ('user', 'User'),
        ('admin', 'Admin'),
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='user')

    def __str__(self):
        return f"{self.username} ({self.role})"


class Inscription(models.Model):
    user = models.ForeignKey('core.User', on_delete=models.CASCADE, related_name='inscriptions')

    # Dados pessoais (simplificados)
    full_name = models.CharField(max_length=200)
    cpf = models.CharField(max_length=14, unique=True)
    birth_date = models.DateField(null=True, blank=True)

    # Contato
    phone = models.CharField(max_length=20)
    email = models.EmailField(null=True, blank=True)

    # Endereço
    cep = models.CharField(max_length=9)
    street = models.CharField(max_length=200)
    number = models.CharField(max_length=20)
    complement = models.CharField(max_length=200, blank=True, default='')
    district = models.CharField(max_length=100)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=2)

    # Socioeconômico
    individual_income = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    housing_type = models.CharField(max_length=20, choices=(
        ('propria', 'Própria'), ('alugada', 'Alugada'), ('cedida', 'Cedida'), ('outra', 'Outra')
    ))
    rent_value = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    # Composição familiar e benefícios como JSON
    family = models.JSONField(default=list, blank=True)
    benefits = models.JSONField(default=list, blank=True)

    consent = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Inscription {self.id} - {self.full_name}"

# Create your models here.
