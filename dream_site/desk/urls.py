from django.contrib.auth.views import LogoutView
from django.urls import path

from . import views

app_name = "desk"
urlpatterns = [
    path("", views.dashboard, name="dashboard"),
    path("login/", views.DeskLogin.as_view(), name="login"),
    path("logout/", LogoutView.as_view(), name="logout"),  # POST only
    path("leads/", views.leads, name="leads"),
    path("leads/new/", views.lead_new, name="lead_new"),
    path("leads/import/", views.lead_import, name="lead_import"),
    path("leads/import/sample.csv", views.lead_import_sample, name="lead_import_sample"),
    path("leads/<int:pk>/", views.lead_detail, name="lead"),
    path("leads/<int:pk>/status/", views.lead_status, name="lead_status"),
    path("reminders/", views.reminders_page, name="reminders"),
    path("reminders/settings/", views.reminder_settings, name="reminder_settings"),
    path("reminders/<int:pk>/sent/", views.reminder_sent, name="reminder_sent"),
    path("reminders/<int:pk>/email/", views.reminder_email, name="reminder_email"),
    path("reminders/<int:pk>/snooze/", views.reminder_snooze, name="reminder_snooze"),
    path("leads/<int:pk>/optout/", views.lead_optout, name="lead_optout"),
    path("properties/", views.properties, name="properties"),
    path("properties/new/", views.property_edit, name="property_new"),
    path("properties/<int:pk>/", views.property_edit, name="property_edit"),
    path("properties/<int:pk>/toggle/<str:field>/", views.property_toggle, name="property_toggle"),
    path("properties/<int:pk>/delete/", views.property_delete, name="property_delete"),
    path("account/password/", views.DeskPassword.as_view(), name="password"),
]
