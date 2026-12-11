from django import forms

from datetime import timedelta

from django.utils import timezone

from properties.models import Inquiry, Property
from properties.utils import normalize_phone


class PropertyForm(forms.ModelForm):
    class Meta:
        model = Property
        fields = ["title", "locality", "listing_type", "property_type", "status", "bedrooms", "area_sqft", "price",
                  "description", "address_line", "floor", "total_floors", "facing", "furnishing", "age_years", "parking",
                  "amenities", "is_published", "is_featured", "is_verified"]
        widgets = {"description": forms.Textarea(attrs={"rows": 5}),
                   "amenities": forms.CheckboxSelectMultiple}

    def __init__(self, *args, user=None, **kwargs):
        super().__init__(*args, **kwargs)
        if not (user and user.is_superuser):
            self.fields.pop("is_verified")  # only the owner can verify a listing
        for name, f in self.fields.items():
            if not isinstance(f.widget, (forms.CheckboxInput, forms.CheckboxSelectMultiple)):
                f.widget.attrs["class"] = "inp"
        self.fields["price"].widget.attrs.update({"inputmode": "numeric", "placeholder": "e.g. 16500000"})


class LeadForm(forms.Form):
    """Add a lead by hand: a call, a walk-in, a portal enquiry, Instagram, a referral."""
    name = forms.CharField(max_length=100)
    phone = forms.CharField(max_length=20, help_text="10-digit mobile. +91 is fine.")
    email = forms.EmailField(required=False)
    interest = forms.ChoiceField(choices=Inquiry.INTEREST, label="They want to")
    source = forms.ChoiceField(choices=Inquiry.SOURCE[:9], initial="phone", label="Where did they come from?")
    listing = forms.ModelChoiceField(queryset=Property.objects.order_by("title"), required=False, empty_label="Not sure / none", label="Property")
    budget = forms.CharField(max_length=60, required=False)
    message = forms.CharField(widget=forms.Textarea(attrs={"rows": 3}), required=False, max_length=2000, label="Notes")
    received_on = forms.DateField(required=False, widget=forms.DateInput(attrs={"type": "date"}), label="Contacted you on",
                                  help_text="Leave blank for today.")
    follow_up_on = forms.DateField(required=False, widget=forms.DateInput(attrs={"type": "date"}), label="Follow up on")
    spoke = forms.BooleanField(required=False, initial=True, label="I have already spoken to them",
                               help_text="Puts them in Contacted and starts the reminder clock now.")

    def clean_phone(self):
        try:
            return normalize_phone(self.cleaned_data["phone"])
        except ValueError as e:
            raise forms.ValidationError(str(e))

    def clean_received_on(self):
        d = self.cleaned_data.get("received_on")
        today = timezone.localdate()
        if d and d > today:
            raise forms.ValidationError("That date is in the future.")
        if d and d < today - timedelta(days=730):
            raise forms.ValidationError("That is more than 2 years ago.")
        return d

    def clean_follow_up_on(self):
        d = self.cleaned_data.get("follow_up_on")
        if d and d < timezone.localdate():
            raise forms.ValidationError("Pick today or a later date.")
        return d
