from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import Inscription
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import authenticate

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ("id", "username", "email", "password")

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user

    def validate_email(self, value):
        if not value:
            raise serializers.ValidationError("Email é obrigatório.")
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("Já existe um usuário com este e-mail.")
        return value


class InscriptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Inscription
        read_only_fields = ("id", "user", "created_at", "updated_at")
        fields = (
            "id",
            "user",
            "full_name",
            "cpf",
            "birth_date",
            "phone",
            "email",
            "cep",
            "street",
            "number",
            "complement",
            "district",
            "city",
            "state",
            "individual_income",
            "housing_type",
            "rent_value",
            "family",
            "benefits",
            "consent",
            "created_at",
            "updated_at",
        )


class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Permite login usando email + password, emitindo par de tokens."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # O TokenObtainPairSerializer define 'username' e 'password'.
        # Tornar 'username' opcional e adicionar campo 'email'.
        self.fields[self.username_field].required = False
        self.fields['email'] = serializers.EmailField(write_only=True, required=True)

    @classmethod
    def get_token(cls, user):
        return super().get_token(user)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')
        if not email or not password:
            raise serializers.ValidationError('Email e senha são obrigatórios.')

        try:
            user = User.objects.get(email__iexact=email)
        except User.DoesNotExist:
            raise serializers.ValidationError('Credenciais inválidas.')

        if not user.check_password(password):
            raise serializers.ValidationError('Credenciais inválidas.')

        # Delegar ao fluxo padrão com o username do usuário encontrado
        data = super().validate({self.username_field: user.get_username(), 'password': password})
        return data
