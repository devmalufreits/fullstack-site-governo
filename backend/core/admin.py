from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
from .models import User, Inscription


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    fieldsets = DjangoUserAdmin.fieldsets + (
        ('Role', {'fields': ('role',)}),
    )
    list_display = ('username', 'email', 'role', 'is_staff', 'is_active')
    list_filter = ('role', 'is_staff', 'is_active')


@admin.register(Inscription)
class InscriptionAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'full_name', 'cpf', 'city', 'state', 'individual_income', 'housing_type', 'created_at'
    )
    search_fields = ('full_name', 'cpf', 'city')
    list_filter = ('housing_type', 'city', 'state', 'created_at')
