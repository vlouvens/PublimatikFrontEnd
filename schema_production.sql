-- ============================================================================
-- SCHÉMA COMPLET PUBLIMATIK v3.0 - MULTILANGUE INTÉGRÉ
-- ============================================================================
-- Ce schéma fusionne le système Publimatik existant avec une architecture
-- multilangue complète basée sur le schéma DBA fourni.
-- 
-- OBJECTIFS:
-- - Système multilangue robuste et indépendant
-- - Gestion de tous les textes dans la BD
-- - Compatibilité avec l'existant Publimatik
-- - Performance optimisée avec index appropriés
-- - Support des fonctionnalités avancées (roles, permissions, audit)
-- ============================================================================

-- Extensions PostgreSQL requises
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
CREATE EXTENSION IF NOT EXISTS "btree_gin";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- Pour la recherche full-text

-- ============================================================================
-- SECTION 1: SYSTÈME DE LANGUES ET INTERNATIONALISATION
-- ============================================================================

-- Table des langues supportées
CREATE TABLE IF NOT EXISTS "SupportedLanguages" (
    "Code" VARCHAR(10) PRIMARY KEY, -- fr, en, es, de, etc.
    "Label" VARCHAR(100) NOT NULL,
    "NativeName" VARCHAR(100) NOT NULL, -- Français, English, Español, etc.
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "IsDefault" BOOLEAN NOT NULL DEFAULT FALSE,
    "Direction" VARCHAR(3) NOT NULL DEFAULT 'ltr', -- ltr ou rtl
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Table centrale pour tous les textes internationalisés
CREATE TABLE IF NOT EXISTS "I18nTexts" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "Key" VARCHAR(255) NOT NULL, -- clé unique pour identifier le texte
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Value" TEXT NOT NULL, -- valeur traduite
    "Context" VARCHAR(100) NULL, -- contexte (ui, email, notifications, etc.)
    "Category" VARCHAR(50) NULL, -- catégorie (buttons, messages, labels, etc.)
    "IsHtml" BOOLEAN NOT NULL DEFAULT FALSE, -- si le contenu contient du HTML
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE("Key", "Locale", "Context")
);

-- ============================================================================
-- SECTION 2: SYSTÈME DE RÔLES ET PERMISSIONS AVANCÉ
-- ============================================================================

-- Table des rôles
CREATE TABLE IF NOT EXISTS "Roles" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "Code" VARCHAR(50) UNIQUE NOT NULL, -- admin, user, moderator, etc.
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Traductions des rôles
CREATE TABLE IF NOT EXISTS "RoleTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "RoleId" UUID NOT NULL REFERENCES "Roles"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Label" VARCHAR(100) NOT NULL,
    "Description" TEXT NULL,
    UNIQUE("RoleId", "Locale")
);

-- Table des permissions
CREATE TABLE IF NOT EXISTS "Permissions" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "Code" VARCHAR(100) UNIQUE NOT NULL, -- create_post, edit_user, manage_billing, etc.
    "Module" VARCHAR(50) NOT NULL, -- posts, users, billing, analytics, etc.
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Traductions des permissions
CREATE TABLE IF NOT EXISTS "PermissionTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "PermissionId" UUID NOT NULL REFERENCES "Permissions"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Label" VARCHAR(100) NOT NULL,
    "Description" TEXT NULL,
    UNIQUE("PermissionId", "Locale")
);

-- Association roles-permissions (many-to-many)
CREATE TABLE IF NOT EXISTS "RolePermissions" (
    "RoleId" UUID REFERENCES "Roles"("Id") ON DELETE CASCADE,
    "PermissionId" UUID REFERENCES "Permissions"("Id") ON DELETE CASCADE,
    "GrantedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "GrantedBy" UUID NULL,
    PRIMARY KEY("RoleId", "PermissionId")
);

-- ============================================================================
-- SECTION 3: ENTREPRISES ET ORGANISATIONS
-- ============================================================================

-- Table des entreprises
CREATE TABLE IF NOT EXISTS "Companies" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "Name" VARCHAR(255) NOT NULL,
    "Slug" VARCHAR(100) UNIQUE NOT NULL,
    "Description" TEXT NULL,
    "Sector" VARCHAR(100) NULL,
    "Size" VARCHAR(50) NULL, -- startup, small, medium, large, enterprise
    "Website" VARCHAR(255) NULL,
    "Phone" VARCHAR(50) NULL,
    "Address" TEXT NULL,
    "City" VARCHAR(100) NULL,
    "Country" VARCHAR(100) NULL,
    "PostalCode" VARCHAR(20) NULL,
    "LogoUrl" VARCHAR(500) NULL,
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Activités des entreprises (historique et logging)
CREATE TABLE IF NOT EXISTS "CompanyActivities" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "CompanyId" UUID NOT NULL REFERENCES "Companies"("Id") ON DELETE CASCADE,
    "Type" VARCHAR(50) NOT NULL, -- registration, subscription, upgrade, etc.
    "Description" TEXT NULL,
    "Metadata" JSONB NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Préférences marketing par entreprise
CREATE TABLE IF NOT EXISTS "MarketingPreferences" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "CompanyId" UUID NOT NULL REFERENCES "Companies"("Id") ON DELETE CASCADE,
    "Goal" VARCHAR(100) NOT NULL, -- brand_awareness, lead_generation, sales, etc.
    "PrimaryChannel" VARCHAR(50) NULL, -- social, email, content, etc.
    "Budget" VARCHAR(50) NULL, -- small, medium, large
    "TargetAudience" TEXT NULL,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 4: UTILISATEURS AMÉLIORÉS (fusion avec Publimatik)
-- ============================================================================

-- Table utilisateurs fusionnée (Publimatik + DBA)
CREATE TABLE IF NOT EXISTS "Users" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- Informations de base
    "Email" VARCHAR(255) NOT NULL UNIQUE,
    "PasswordHash" VARCHAR(255) NOT NULL,
    "FirstName" VARCHAR(100) NOT NULL,
    "LastName" VARCHAR(100) NOT NULL,
    "DisplayName" VARCHAR(255) NULL, -- nom affiché publiquement
    "Phone" VARCHAR(50) NULL,
    "AvatarUrl" VARCHAR(500) NULL,
    
    -- Localisation et préférences
    "Locale" VARCHAR(10) NOT NULL DEFAULT 'fr' REFERENCES "SupportedLanguages"("Code"),
    "Timezone" VARCHAR(50) NOT NULL DEFAULT 'UTC',
    "DateFormat" VARCHAR(20) NOT NULL DEFAULT 'dd/MM/yyyy',
    "TimeFormat" VARCHAR(10) NOT NULL DEFAULT '24h',
    
    -- Sécurité et authentification
    "RefreshToken" VARCHAR(1000) NULL,
    "RefreshTokenExpiryTime" TIMESTAMP NULL,
    "IsTwoFactorEnabled" BOOLEAN NOT NULL DEFAULT FALSE,
    "TwoFactorSecretKey" VARCHAR(255) NULL,
    "LastLoginIp" VARCHAR(45) NULL,
    "LastLoginAt" TIMESTAMP NULL,
    "LastSeenAt" TIMESTAMP NULL,
    "FailedLoginAttempts" INTEGER NOT NULL DEFAULT 0,
    "LockedUntil" TIMESTAMP NULL,
    
    -- Statut et validation
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "IsConfirmed" BOOLEAN NOT NULL DEFAULT FALSE,
    "IsDeleted" BOOLEAN NOT NULL DEFAULT FALSE,
    "DeletedAt" TIMESTAMP NULL,
    
    -- Relations
    "RoleId" UUID NOT NULL REFERENCES "Roles"("Id"),
    "CompanyId" UUID NULL REFERENCES "Companies"("Id"),
    
    -- Timestamps
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Tokens de confirmation utilisateur
CREATE TABLE IF NOT EXISTS "UserConfirmationTokens" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "UserId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "Token" VARCHAR(255) NOT NULL,
    "Type" VARCHAR(50) NOT NULL DEFAULT 'email_confirmation', -- email_confirmation, password_reset, etc.
    "ExpiresAt" TIMESTAMP NOT NULL,
    "UsedAt" TIMESTAMP NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Paramètres utilisateur personnalisés
CREATE TABLE IF NOT EXISTS "UserSettings" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "UserId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "Key" VARCHAR(100) NOT NULL,
    "Value" TEXT NOT NULL,
    "Category" VARCHAR(50) NULL, -- ui, notifications, privacy, etc.
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE("UserId", "Key")
);

-- Audit des actions utilisateurs
CREATE TABLE IF NOT EXISTS "UserAudit" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "UserId" UUID NULL REFERENCES "Users"("Id"),
    "Action" VARCHAR(100) NOT NULL,
    "TargetEntityType" VARCHAR(100) NULL,
    "TargetEntityId" VARCHAR(100) NULL,
    "Details" JSONB NULL,
    "IpAddress" INET NULL,
    "UserAgent" TEXT NULL,
    "SessionId" VARCHAR(100) NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 5: PLANS D'ABONNEMENT ET FACTURATION
-- ============================================================================

-- Plans d'abonnement
CREATE TABLE IF NOT EXISTS "SubscriptionPlans" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "Code" VARCHAR(50) UNIQUE NOT NULL, -- free, pro, enterprise
    "PriceCents" INTEGER NOT NULL DEFAULT 0, -- prix en centimes
    "Currency" VARCHAR(3) NOT NULL DEFAULT 'EUR',
    "BillingInterval" VARCHAR(20) NOT NULL DEFAULT 'monthly', -- monthly, yearly
    "TrialDays" INTEGER NOT NULL DEFAULT 0,
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "DisplayOrder" INTEGER NOT NULL DEFAULT 0,
    "MaxUsers" INTEGER NOT NULL DEFAULT 1,
    "MaxProjects" INTEGER NOT NULL DEFAULT 1,
    "StorageGb" INTEGER NOT NULL DEFAULT 1,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Traductions des plans
CREATE TABLE IF NOT EXISTS "SubscriptionPlanTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "PlanId" UUID NOT NULL REFERENCES "SubscriptionPlans"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Name" VARCHAR(100) NOT NULL,
    "Description" TEXT NULL,
    "Features" JSONB NULL, -- liste des fonctionnalités traduites
    UNIQUE("PlanId", "Locale")
);

-- Souscriptions utilisateurs
CREATE TABLE IF NOT EXISTS "Subscriptions" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "UserId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "PlanId" UUID NOT NULL REFERENCES "SubscriptionPlans"("Id"),
    "Status" VARCHAR(50) NOT NULL DEFAULT 'active', -- active, canceled, expired, trial
    "StartedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ExpiresAt" TIMESTAMP NULL,
    "CanceledAt" TIMESTAMP NULL,
    "TrialEndsAt" TIMESTAMP NULL,
    "PaymentMethod" VARCHAR(50) NULL,
    "StripeCustomerId" VARCHAR(255) NULL,
    "StripeSubscriptionId" VARCHAR(255) NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 6: FONCTIONNALITÉS PAR PLAN (Publimatik)
-- ============================================================================

-- Fonctionnalités disponibles par plan
CREATE TABLE IF NOT EXISTS "PlanFeatures" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "PlanId" UUID NOT NULL REFERENCES "SubscriptionPlans"("Id") ON DELETE CASCADE,
    "FeatureCode" VARCHAR(100) NOT NULL,
    "IsEnabled" BOOLEAN NOT NULL DEFAULT TRUE,
    "Limit" INTEGER NOT NULL DEFAULT -1, -- -1 = unlimited
    "LimitPeriod" VARCHAR(20) NOT NULL DEFAULT 'monthly', -- daily, weekly, monthly
    "Configuration" JSONB NULL, -- configuration spécifique
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE("PlanId", "FeatureCode")
);

-- Traductions des fonctionnalités
CREATE TABLE IF NOT EXISTS "PlanFeatureTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "PlanFeatureId" UUID NOT NULL REFERENCES "PlanFeatures"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Name" VARCHAR(100) NOT NULL,
    "Description" TEXT NULL,
    UNIQUE("PlanFeatureId", "Locale")
);

-- Suivi d'utilisation des fonctionnalités
CREATE TABLE IF NOT EXISTS "FeatureUsages" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "UserId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "FeatureCode" VARCHAR(100) NOT NULL,
    "UsageCount" INTEGER NOT NULL DEFAULT 0,
    "Period" VARCHAR(20) NOT NULL DEFAULT 'monthly',
    "PeriodStart" TIMESTAMP NOT NULL,
    "PeriodEnd" TIMESTAMP NOT NULL,
    "LastUsed" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 7: POSTS ET CONTENU MULTILANGUE
-- ============================================================================

-- Table des posts (base sans contenu)
CREATE TABLE IF NOT EXISTS "Posts" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "UserId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "ScheduledDate" TIMESTAMP NULL,
    "Channel" VARCHAR(50) NOT NULL DEFAULT 'social', -- social, blog, newsletter
    "Status" VARCHAR(50) NOT NULL DEFAULT 'draft', -- draft, scheduled, published, failed
    "IsPublished" BOOLEAN NOT NULL DEFAULT FALSE,
    "PublishedAt" TIMESTAMP NULL,
    "TargetPlatforms" JSONB NULL, -- ["facebook", "linkedin", "instagram"]
    "PublishingAttempts" INTEGER NOT NULL DEFAULT 0,
    "MaxRetryAttempts" INTEGER NOT NULL DEFAULT 3,
    "NextRetryAt" TIMESTAMP NULL,
    "PublishingError" TEXT NULL,
    "PlatformStatus" JSONB NULL, -- statut par plateforme
    "ImageUrl" VARCHAR(500) NULL,
    "VideoUrl" VARCHAR(500) NULL,
    "Tags" JSONB NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Traductions des posts
CREATE TABLE IF NOT EXISTS "PostTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "PostId" UUID NOT NULL REFERENCES "Posts"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Title" VARCHAR(500) NOT NULL,
    "Content" TEXT NOT NULL,
    "Excerpt" TEXT NULL,
    "MetaDescription" VARCHAR(160) NULL, -- pour SEO
    "Slug" VARCHAR(255) NULL, -- pour URLs conviviales
    UNIQUE("PostId", "Locale")
);

-- ============================================================================
-- SECTION 8: MÉDIAS ET FICHIERS
-- ============================================================================

-- Table des médias uploadés
CREATE TABLE IF NOT EXISTS "MediaUploads" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "UserId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "FileName" VARCHAR(255) NOT NULL,
    "OriginalFileName" VARCHAR(255) NOT NULL,
    "ContentType" VARCHAR(100) NOT NULL,
    "FileSize" BIGINT NOT NULL DEFAULT 0,
    "Width" INTEGER NULL, -- pour images/vidéos
    "Height" INTEGER NULL, -- pour images/vidéos
    "Duration" INTEGER NULL, -- pour vidéos/audio (secondes)
    "StoragePath" VARCHAR(500) NULL,
    "ThumbnailPath" VARCHAR(500) NULL,
    "OptimizedPath" VARCHAR(500) NULL,
    "Status" VARCHAR(50) NOT NULL DEFAULT 'uploading', -- uploading, processing, completed, failed
    "ProcessingProgress" INTEGER NOT NULL DEFAULT 0,
    "UploadSessionId" VARCHAR(100) NULL,
    "ChunkCount" INTEGER NULL,
    "ChunksUploaded" INTEGER NOT NULL DEFAULT 0,
    "Metadata" JSONB NULL,
    "ErrorMessage" TEXT NULL,
    "CompletedAt" TIMESTAMP NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Traductions/Descriptions des médias
CREATE TABLE IF NOT EXISTS "MediaTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "MediaId" UUID NOT NULL REFERENCES "MediaUploads"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Title" VARCHAR(255) NULL,
    "Description" TEXT NULL,
    "AltText" VARCHAR(255) NULL, -- texte alternatif pour accessibilité
    UNIQUE("MediaId", "Locale")
);

-- Jobs de traitement des médias
CREATE TABLE IF NOT EXISTS "MediaProcessingJobs" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "MediaUploadId" UUID NOT NULL REFERENCES "MediaUploads"("Id") ON DELETE CASCADE,
    "JobType" VARCHAR(50) NOT NULL, -- thumbnail, optimize, transcode
    "Status" VARCHAR(50) NOT NULL DEFAULT 'pending',
    "Parameters" JSONB NULL,
    "Result" JSONB NULL,
    "ErrorMessage" TEXT NULL,
    "StartedAt" TIMESTAMP NULL,
    "CompletedAt" TIMESTAMP NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 9: PUBLICATION ET RÉSEAUX SOCIAUX
-- ============================================================================

-- Comptes de réseaux sociaux
CREATE TABLE IF NOT EXISTS "SocialMediaAccounts" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "UserId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "Platform" VARCHAR(50) NOT NULL, -- facebook, instagram, linkedin, twitter
    "AccountId" VARCHAR(255) NOT NULL, -- ID sur la plateforme
    "AccountName" VARCHAR(255) NOT NULL,
    "AccessToken" TEXT NOT NULL,
    "RefreshToken" VARCHAR(1000) NULL,
    "TokenExpiresAt" TIMESTAMP NULL,
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "LastSyncAt" TIMESTAMP NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE("UserId", "Platform", "AccountId")
);

-- Queue de publication
CREATE TABLE IF NOT EXISTS "PublishingJobQueues" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "UserId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "PostId" UUID NOT NULL REFERENCES "Posts"("Id") ON DELETE CASCADE,
    "Platform" VARCHAR(50) NOT NULL,
    "Title" VARCHAR(500) NOT NULL,
    "Content" TEXT NOT NULL,
    "ImageUrl" VARCHAR(500) NULL,
    "VideoUrl" VARCHAR(500) NULL,
    "ScheduledDate" TIMESTAMP NOT NULL,
    "ScheduledFor" TIMESTAMP NOT NULL,
    "Status" VARCHAR(50) NOT NULL DEFAULT 'pending',
    "Priority" INTEGER NOT NULL DEFAULT 1, -- 1=normal, 2=high, 3=urgent
    "RetryCount" INTEGER NOT NULL DEFAULT 0,
    "MaxRetryAttempts" INTEGER NOT NULL DEFAULT 3,
    "NextRetryAt" TIMESTAMP NULL,
    "LastError" TEXT NULL,
    "ErrorMessage" TEXT NULL,
    "ProcessedAt" TIMESTAMP NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Logs de publication détaillés
CREATE TABLE IF NOT EXISTS "SocialMediaPublishLogs" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "UserId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "PublishingJobId" UUID NOT NULL REFERENCES "PublishingJobQueues"("Id") ON DELETE CASCADE,
    "PostId" UUID NOT NULL REFERENCES "Posts"("Id") ON DELETE CASCADE,
    "Platform" VARCHAR(50) NOT NULL,
    "Status" VARCHAR(50) NOT NULL, -- success, failed, pending
    "Action" VARCHAR(50) NOT NULL, -- publish, update, delete
    "PostIdOnPlatform" VARCHAR(255) NULL,
    "Response" JSONB NULL, -- réponse complète de l'API
    "ErrorMessage" TEXT NULL,
    "ImageUrl" VARCHAR(500) NULL,
    "VideoUrl" VARCHAR(500) NULL,
    "PublishedAt" TIMESTAMP NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 10: CALENDRIER ET ÉVÉNEMENTS
-- ============================================================================

-- Événements du calendrier
CREATE TABLE IF NOT EXISTS "CalendarEvents" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "CreatorId" UUID NOT NULL REFERENCES "Users"("Id"),
    "StartDate" TIMESTAMP NOT NULL,
    "EndDate" TIMESTAMP NOT NULL,
    "IsAllDay" BOOLEAN NOT NULL DEFAULT FALSE,
    "Timezone" VARCHAR(50) NULL,
    "Location" VARCHAR(255) NULL,
    "RecurrenceRule" VARCHAR(255) NULL, -- RRULE format
    "Status" VARCHAR(50) NOT NULL DEFAULT 'confirmed', -- confirmed, tentative, cancelled
    "Visibility" VARCHAR(50) NOT NULL DEFAULT 'private', -- private, public, shared
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Traductions des événements
CREATE TABLE IF NOT EXISTS "CalendarEventTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "EventId" UUID NOT NULL REFERENCES "CalendarEvents"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Title" VARCHAR(255) NOT NULL,
    "Description" TEXT NULL,
    UNIQUE("EventId", "Locale")
);

-- Participants aux événements
CREATE TABLE IF NOT EXISTS "CalendarEventParticipants" (
    "EventId" UUID REFERENCES "CalendarEvents"("Id") ON DELETE CASCADE,
    "UserId" UUID REFERENCES "Users"("Id") ON DELETE CASCADE,
    "Status" VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, accepted, declined
    "Role" VARCHAR(50) NOT NULL DEFAULT 'attendee', -- organizer, attendee, optional
    "AddedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY("EventId", "UserId")
);

-- ============================================================================
-- SECTION 11: NOTIFICATIONS ET MESSAGERIE
-- ============================================================================

-- Notifications
CREATE TABLE IF NOT EXISTS "Notifications" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "UserId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "Type" VARCHAR(50) NOT NULL, -- info, warning, error, success
    "Channel" VARCHAR(50) NOT NULL DEFAULT 'in_app', -- in_app, email, push
    "IsRead" BOOLEAN NOT NULL DEFAULT FALSE,
    "ReadAt" TIMESTAMP NULL,
    "Data" JSONB NULL, -- données supplémentaires
    "ExpiresAt" TIMESTAMP NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Traductions des notifications
CREATE TABLE IF NOT EXISTS "NotificationTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "NotificationId" UUID NOT NULL REFERENCES "Notifications"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Title" VARCHAR(255) NOT NULL,
    "Message" TEXT NOT NULL,
    UNIQUE("NotificationId", "Locale")
);

-- Préférences de notification
CREATE TABLE IF NOT EXISTS "NotificationPreferences" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "UserId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "Channel" VARCHAR(50) NOT NULL, -- email, push, sms, in_app
    "Type" VARCHAR(50) NOT NULL, -- marketing, security, updates, etc.
    "IsEnabled" BOOLEAN NOT NULL DEFAULT TRUE,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE("UserId", "Channel", "Type")
);

-- Conversations
CREATE TABLE IF NOT EXISTS "Conversations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "Type" VARCHAR(50) NOT NULL DEFAULT 'direct', -- direct, group, channel
    "IsArchived" BOOLEAN NOT NULL DEFAULT FALSE,
    "LastMessageAt" TIMESTAMP NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Participants aux conversations
CREATE TABLE IF NOT EXISTS "ConversationParticipants" (
    "ConversationId" UUID REFERENCES "Conversations"("Id") ON DELETE CASCADE,
    "UserId" UUID REFERENCES "Users"("Id") ON DELETE CASCADE,
    "Role" VARCHAR(50) NOT NULL DEFAULT 'member', -- admin, member, viewer
    "JoinedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "LeftAt" TIMESTAMP NULL,
    PRIMARY KEY("ConversationId", "UserId")
);

-- Messages
CREATE TABLE IF NOT EXISTS "Messages" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "ConversationId" UUID NOT NULL REFERENCES "Conversations"("Id") ON DELETE CASCADE,
    "SenderId" UUID NOT NULL REFERENCES "Users"("Id"),
    "ParentMessageId" UUID NULL REFERENCES "Messages"("Id"), -- pour les réponses
    "Type" VARCHAR(50) NOT NULL DEFAULT 'text', -- text, image, file, system
    "Content" TEXT NULL,
    "Metadata" JSONB NULL, -- informations supplémentaires
    "IsEdited" BOOLEAN NOT NULL DEFAULT FALSE,
    "EditedAt" TIMESTAMP NULL,
    "IsDeleted" BOOLEAN NOT NULL DEFAULT FALSE,
    "DeletedAt" TIMESTAMP NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Traductions des messages (pour les messages système multilingues)
CREATE TABLE IF NOT EXISTS "MessageTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "MessageId" UUID NOT NULL REFERENCES "Messages"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Content" TEXT NOT NULL,
    UNIQUE("MessageId", "Locale")
);

-- ============================================================================
-- SECTION 12: CMS ET PAGES DYNAMIQUES
-- ============================================================================

-- Pages CMS
CREATE TABLE IF NOT EXISTS "Pages" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "Slug" VARCHAR(255) UNIQUE NOT NULL,
    "Type" VARCHAR(50) NOT NULL DEFAULT 'page', -- page, post, product, etc.
    "Status" VARCHAR(50) NOT NULL DEFAULT 'draft', -- draft, published, archived
    "PublishedAt" TIMESTAMP NULL,
    "AuthorId" UUID NULL REFERENCES "Users"("Id"),
    "ParentId" UUID NULL REFERENCES "Pages"("Id"), -- pour la hiérarchie
    "MenuOrder" INTEGER NOT NULL DEFAULT 0,
    "FeaturedImageId" UUID NULL REFERENCES "MediaUploads"("Id"),
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Traductions des pages
CREATE TABLE IF NOT EXISTS "PageTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "PageId" UUID NOT NULL REFERENCES "Pages"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Title" VARCHAR(255) NOT NULL,
    "Content" TEXT NOT NULL,
    "Excerpt" TEXT NULL,
    "MetaTitle" VARCHAR(60) NULL,
    "MetaDescription" VARCHAR(160) NULL,
    "MetaKeywords" VARCHAR(255) NULL,
    UNIQUE("PageId", "Locale")
);

-- ============================================================================
-- SECTION 13: ANALYTICS ET ÉVÉNEMENTS
-- ============================================================================

-- Événements analytics
CREATE TABLE IF NOT EXISTS "AnalyticsEvents" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "UserId" UUID NULL REFERENCES "Users"("Id"),
    "SessionId" VARCHAR(100) NULL,
    "EventType" VARCHAR(100) NOT NULL, -- page_view, click, conversion, etc.
    "EventCategory" VARCHAR(50) NULL,
    "EventAction" VARCHAR(100) NULL,
    "EventLabel" VARCHAR(255) NULL,
    "EventValue" INTEGER NULL,
    "PageUrl" VARCHAR(500) NULL,
    "Referrer" VARCHAR(500) NULL,
    "UserAgent" TEXT NULL,
    "IpAddress" INET NULL,
    "Country" VARCHAR(100) NULL,
    "Region" VARCHAR(100) NULL,
    "City" VARCHAR(100) NULL,
    "Device" VARCHAR(50) NULL,
    "Browser" VARCHAR(50) NULL,
    "Os" VARCHAR(50) NULL,
    "EventData" JSONB NULL, -- données personnalisées
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 14: WEBHOOKS ET INTÉGRATIONS
-- ============================================================================

-- Webhooks
CREATE TABLE IF NOT EXISTS "Webhooks" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "UserId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "Name" VARCHAR(100) NOT NULL,
    "Url" VARCHAR(500) NOT NULL,
    "Events" JSONB NOT NULL, -- types d'événements à écouter
    "Secret" VARCHAR(255) NULL, -- secret pour signature
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "FailureCount" INTEGER NOT NULL DEFAULT 0,
    "LastTriggeredAt" TIMESTAMP NULL,
    "LastFailureAt" TIMESTAMP NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Logs des webhooks
CREATE TABLE IF NOT EXISTS "WebhookLogs" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "WebhookId" UUID NOT NULL REFERENCES "Webhooks"("Id") ON DELETE CASCADE,
    "EventType" VARCHAR(100) NOT NULL,
    "Payload" JSONB NOT NULL,
    "Response" JSONB NULL,
    "StatusCode" INTEGER NULL,
    "Success" BOOLEAN NOT NULL DEFAULT FALSE,
    "Error" TEXT NULL,
    "TriggeredAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 15: PARAMÈTRES GLOBAUX ET CONFIGURATION
-- ============================================================================

-- Paramètres globaux de l'application
CREATE TABLE IF NOT EXISTS "AppSettings" (
    "Key" VARCHAR(100) PRIMARY KEY,
    "Value" TEXT NOT NULL,
    "Type" VARCHAR(20) NOT NULL DEFAULT 'string', -- string, number, boolean, json
    "Category" VARCHAR(50) NULL, -- system, ui, integrations, etc.
    "IsPublic" BOOLEAN NOT NULL DEFAULT FALSE, -- visible côté client
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedBy" UUID NULL REFERENCES "Users"("Id")
);

-- Traductions des paramètres (pour ceux affichés dans l'interface)
CREATE TABLE IF NOT EXISTS "AppSettingTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "SettingKey" VARCHAR(100) NOT NULL REFERENCES "AppSettings"("Key") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Label" VARCHAR(100) NOT NULL,
    "Description" TEXT NULL,
    UNIQUE("SettingKey", "Locale")
);

-- Audit des changements de paramètres
CREATE TABLE IF NOT EXISTS "SettingsAudit" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "SettingKey" VARCHAR(100) NOT NULL,
    "OldValue" TEXT NULL,
    "NewValue" TEXT NOT NULL,
    "ChangedBy" UUID NOT NULL REFERENCES "Users"("Id"),
    "IpAddress" INET NULL,
    "UserAgent" TEXT NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 16: THÈMES ET PERSONNALISATION
-- ============================================================================

-- Thèmes disponibles
CREATE TABLE IF NOT EXISTS "Themes" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "Code" VARCHAR(50) UNIQUE NOT NULL, -- default, dark, light, corporate
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "IsDefault" BOOLEAN NOT NULL DEFAULT FALSE,
    "PreviewImageUrl" VARCHAR(500) NULL,
    "CssVariables" JSONB NULL, -- variables CSS personnalisées
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Traductions des thèmes
CREATE TABLE IF NOT EXISTS "ThemeTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "ThemeId" UUID NOT NULL REFERENCES "Themes"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Name" VARCHAR(100) NOT NULL,
    "Description" TEXT NULL,
    UNIQUE("ThemeId", "Locale")
);

-- ============================================================================
-- SECTION 17: INDEX POUR PERFORMANCE OPTIMALE
-- ============================================================================

-- Index sur SupportedLanguages
CREATE INDEX IF NOT EXISTS "idx_supportedlanguages_isactive" ON "SupportedLanguages"("IsActive");
CREATE INDEX IF NOT EXISTS "idx_supportedlanguages_isdefault" ON "SupportedLanguages"("IsDefault");

-- Index sur I18nTexts (très important pour les performances)
CREATE INDEX IF NOT EXISTS "idx_i18ntexts_key_locale" ON "I18nTexts"("Key", "Locale");
CREATE INDEX IF NOT EXISTS "idx_i18ntexts_locale_context" ON "I18nTexts"("Locale", "Context");
CREATE INDEX IF NOT EXISTS "idx_i18ntexts_category" ON "I18nTexts"("Category");
CREATE INDEX IF NOT EXISTS "idx_i18ntexts_key_context" ON "I18nTexts"("Key", "Context");
-- Index full-text pour recherche dans les traductions
CREATE INDEX IF NOT EXISTS "idx_i18ntexts_value_fulltext" ON "I18nTexts" USING gin(to_tsvector('french', "Value"));

-- Index sur Users
CREATE INDEX IF NOT EXISTS "idx_users_email" ON "Users"("Email");
CREATE INDEX IF NOT EXISTS "idx_users_roleid" ON "Users"("RoleId");
CREATE INDEX IF NOT EXISTS "idx_users_companyid" ON "Users"("CompanyId");
CREATE INDEX IF NOT EXISTS "idx_users_locale" ON "Users"("Locale");
CREATE INDEX IF NOT EXISTS "idx_users_isactive" ON "Users"("IsActive");
CREATE INDEX IF NOT EXISTS "idx_users_isdeleted" ON "Users"("IsDeleted");
CREATE INDEX IF NOT EXISTS "idx_users_lastloginat" ON "Users"("LastLoginAt");
CREATE INDEX IF NOT EXISTS "idx_users_createdat" ON "Users"("CreatedAt");

-- Index sur Posts et PostTranslations
CREATE INDEX IF NOT EXISTS "idx_posts_userid" ON "Posts"("UserId");
CREATE INDEX IF NOT EXISTS "idx_posts_status" ON "Posts"("Status");
CREATE INDEX IF NOT EXISTS "idx_posts_scheduleddate" ON "Posts"("ScheduledDate");
CREATE INDEX IF NOT EXISTS "idx_posts_ispublished" ON "Posts"("IsPublished");
CREATE INDEX IF NOT EXISTS "idx_posts_targetplatforms" ON "Posts" USING GIN("TargetPlatforms");
CREATE INDEX IF NOT EXISTS "idx_posts_createdat" ON "Posts"("CreatedAt");

CREATE INDEX IF NOT EXISTS "idx_posttranslations_postid_locale" ON "PostTranslations"("PostId", "Locale");
CREATE INDEX IF NOT EXISTS "idx_posttranslations_locale" ON "PostTranslations"("Locale");
-- Index full-text pour recherche dans les posts
CREATE INDEX IF NOT EXISTS "idx_posttranslations_title_fulltext" ON "PostTranslations" USING gin(to_tsvector('french', "Title"));
CREATE INDEX IF NOT EXISTS "idx_posttranslations_content_fulltext" ON "PostTranslations" USING gin(to_tsvector('french', "Content"));

-- Index sur Articles
CREATE INDEX IF NOT EXISTS "idx_articles_authorid" ON "Articles"("AuthorId");
CREATE INDEX IF NOT EXISTS "idx_articles_categoryid" ON "Articles"("CategoryId");
CREATE INDEX IF NOT EXISTS "idx_articles_status" ON "Articles"("Status");
CREATE INDEX IF NOT EXISTS "idx_articles_priority" ON "Articles"("Priority");
CREATE INDEX IF NOT EXISTS "idx_articles_publishedat" ON "Articles"("PublishedAt");
CREATE INDEX IF NOT EXISTS "idx_articles_createdat" ON "Articles"("CreatedAt");
CREATE INDEX IF NOT EXISTS "idx_articles_status_publishedat" ON "Articles"("Status", "PublishedAt");
CREATE INDEX IF NOT EXISTS "idx_articles_priority_status" ON "Articles"("Priority", "Status");

-- Index sur ArticleTranslations
CREATE INDEX IF NOT EXISTS "idx_articletranslations_articleid_locale" ON "ArticleTranslations"("ArticleId", "Locale");
CREATE INDEX IF NOT EXISTS "idx_articletranslations_slug_locale" ON "ArticleTranslations"("Slug", "Locale");
CREATE INDEX IF NOT EXISTS "idx_articletranslations_title_fulltext" ON "ArticleTranslations" USING gin(to_tsvector('french', "Title"));
CREATE INDEX IF NOT EXISTS "idx_articletranslations_content_fulltext" ON "ArticleTranslations" USING gin(to_tsvector('french', "Content"));
CREATE INDEX IF NOT EXISTS "idx_articletranslations_excerpt_fulltext" ON "ArticleTranslations" USING gin(to_tsvector('french', "Excerpt"));

-- Index sur MediaUploads
CREATE INDEX IF NOT EXISTS "idx_mediauploads_userid" ON "MediaUploads"("UserId");
CREATE INDEX IF NOT EXISTS "idx_mediauploads_status" ON "MediaUploads"("Status");
CREATE INDEX IF NOT EXISTS "idx_mediauploads_contenttype" ON "MediaUploads"("ContentType");
CREATE INDEX IF NOT EXISTS "idx_mediauploads_uploadsessionid" ON "MediaUploads"("UploadSessionId");
CREATE INDEX IF NOT EXISTS "idx_mediauploads_createdat" ON "MediaUploads"("CreatedAt");

-- Index sur PublishingJobQueues
CREATE INDEX IF NOT EXISTS "idx_publishingjobqueues_userid" ON "PublishingJobQueues"("UserId");
CREATE INDEX IF NOT EXISTS "idx_publishingjobqueues_postid" ON "PublishingJobQueues"("PostId");
CREATE INDEX IF NOT EXISTS "idx_publishingjobqueues_status" ON "PublishingJobQueues"("Status");
CREATE INDEX IF NOT EXISTS "idx_publishingjobqueues_platform" ON "PublishingJobQueues"("Platform");
CREATE INDEX IF NOT EXISTS "idx_publishingjobqueues_scheduledfor" ON "PublishingJobQueues"("ScheduledFor");
CREATE INDEX IF NOT EXISTS "idx_publishingjobqueues_nextretryat" ON "PublishingJobQueues"("NextRetryAt");
CREATE INDEX IF NOT EXISTS "idx_publishingjobqueues_priority" ON "PublishingJobQueues"("Priority");

-- Index sur SocialMediaPublishLogs
CREATE INDEX IF NOT EXISTS "idx_socialmediapublishlogs_userid" ON "SocialMediaPublishLogs"("UserId");
CREATE INDEX IF NOT EXISTS "idx_socialmediapublishlogs_publishingjobid" ON "SocialMediaPublishLogs"("PublishingJobId");
CREATE INDEX IF NOT EXISTS "idx_socialmediapublishlogs_postid" ON "SocialMediaPublishLogs"("PostId");
CREATE INDEX IF NOT EXISTS "idx_socialmediapublishlogs_platform" ON "SocialMediaPublishLogs"("Platform");
CREATE INDEX IF NOT EXISTS "idx_socialmediapublishlogs_status" ON "SocialMediaPublishLogs"("Status");
CREATE INDEX IF NOT EXISTS "idx_socialmediapublishlogs_createdat" ON "SocialMediaPublishLogs"("CreatedAt");

-- Index sur Notifications
CREATE INDEX IF NOT EXISTS "idx_notifications_userid" ON "Notifications"("UserId");
CREATE INDEX IF NOT EXISTS "idx_notifications_type" ON "Notifications"("Type");
CREATE INDEX IF NOT EXISTS "idx_notifications_isread" ON "Notifications"("IsRead");
CREATE INDEX IF NOT EXISTS "idx_notifications_createdat" ON "Notifications"("CreatedAt");
CREATE INDEX IF NOT EXISTS "idx_notifications_expiresat" ON "Notifications"("ExpiresAt") WHERE "ExpiresAt" IS NOT NULL;

-- Index sur AnalyticsEvents
CREATE INDEX IF NOT EXISTS "idx_analyticsevents_userid" ON "AnalyticsEvents"("UserId");
CREATE INDEX IF NOT EXISTS "idx_analyticsevents_eventtype" ON "AnalyticsEvents"("EventType");
CREATE INDEX IF NOT EXISTS "idx_analyticsevents_createdat" ON "AnalyticsEvents"("CreatedAt");
CREATE INDEX IF NOT EXISTS "idx_analyticsevents_sessionid" ON "AnalyticsEvents"("SessionId");

-- Index sur UserAudit
CREATE INDEX IF NOT EXISTS "idx_useraudit_userid" ON "UserAudit"("UserId");
CREATE INDEX IF NOT EXISTS "idx_useraudit_action" ON "UserAudit"("Action");
CREATE INDEX IF NOT EXISTS "idx_useraudit_createdat" ON "UserAudit"("CreatedAt");
CREATE INDEX IF NOT EXISTS "idx_useraudit_targetentitytype" ON "UserAudit"("TargetEntityType");

-- Index sur ArticleCategories
CREATE INDEX IF NOT EXISTS "idx_articlecategories_code" ON "ArticleCategories"("Code");
CREATE INDEX IF NOT EXISTS "idx_articlecategories_isactive" ON "ArticleCategories"("IsActive");
CREATE INDEX IF NOT EXISTS "idx_articlecategories_displayorder" ON "ArticleCategories"("DisplayOrder");

-- Index sur ArticleCategoryTranslations
CREATE INDEX IF NOT EXISTS "idx_articlecategorytranslations_categoryid_locale" ON "ArticleCategoryTranslations"("CategoryId", "Locale");
CREATE INDEX IF NOT EXISTS "idx_articlecategorytranslations_slug_locale" ON "ArticleCategoryTranslations"("Slug", "Locale");
CREATE INDEX IF NOT EXISTS "idx_articlecategorytranslations_name_fulltext" ON "ArticleCategoryTranslations" USING gin(to_tsvector('french', "Name"));

-- Index sur ArticleTags
CREATE INDEX IF NOT EXISTS "idx_articletags_code" ON "ArticleTags"("Code");
CREATE INDEX IF NOT EXISTS "idx_articletags_isactive" ON "ArticleTags"("IsActive");

-- Index sur ArticleTagTranslations
CREATE INDEX IF NOT EXISTS "idx_articletagtranslations_tagid_locale" ON "ArticleTagTranslations"("TagId", "Locale");
CREATE INDEX IF NOT EXISTS "idx_articletagtranslations_slug_locale" ON "ArticleTagTranslations"("Slug", "Locale");

-- Index sur Articles (performance critique)
CREATE INDEX IF NOT EXISTS "idx_articles_authorid" ON "Articles"("AuthorId");
CREATE INDEX IF NOT EXISTS "idx_articles_categoryid" ON "Articles"("CategoryId");
CREATE INDEX IF NOT EXISTS "idx_articles_status" ON "Articles"("Status");
CREATE INDEX IF NOT EXISTS "idx_articles_priority" ON "Articles"("Priority");
CREATE INDEX IF NOT EXISTS "idx_articles_publishedat" ON "Articles"("PublishedAt");
CREATE INDEX IF NOT EXISTS "idx_articles_createdat" ON "Articles"("CreatedAt");
CREATE INDEX IF NOT EXISTS "idx_articles_status_publishedat" ON "Articles"("Status", "PublishedAt");
CREATE INDEX IF NOT EXISTS "idx_articles_priority_status" ON "Articles"("Priority", "Status");

-- Index sur ArticleTranslations
CREATE INDEX IF NOT EXISTS "idx_articletranslations_articleid_locale" ON "ArticleTranslations"("ArticleId", "Locale");
CREATE INDEX IF NOT EXISTS "idx_articletranslations_slug_locale" ON "ArticleTranslations"("Slug", "Locale");
CREATE INDEX IF NOT EXISTS "idx_articletranslations_title_fulltext" ON "ArticleTranslations" USING gin(to_tsvector('french', "Title"));
CREATE INDEX IF NOT EXISTS "idx_articletranslations_content_fulltext" ON "ArticleTranslations" USING gin(to_tsvector('french', "Content"));
CREATE INDEX IF NOT EXISTS "idx_articletranslations_excerpt_fulltext" ON "ArticleTranslations" USING gin(to_tsvector('french', "Excerpt"));

-- Index sur ArticleTagAssociations
CREATE INDEX IF NOT EXISTS "idx_articletagassociations_articleid" ON "ArticleTagAssociations"("ArticleId");
CREATE INDEX IF NOT EXISTS "idx_articletagassociations_tagid" ON "ArticleTagAssociations"("TagId");

-- Index sur interactions utilisateurs
CREATE INDEX IF NOT EXISTS "idx_articlelikes_articleid" ON "ArticleLikes"("ArticleId");
CREATE INDEX IF NOT EXISTS "idx_articlelikes_userid" ON "ArticleLikes"("UserId");
CREATE INDEX IF NOT EXISTS "idx_articlelikes_createdat" ON "ArticleLikes"("CreatedAt");

CREATE INDEX IF NOT EXISTS "idx_articleshares_articleid" ON "ArticleShares"("ArticleId");
CREATE INDEX IF NOT EXISTS "idx_articleshares_platform" ON "ArticleShares"("Platform");
CREATE INDEX IF NOT EXISTS "idx_articleshares_createdat" ON "ArticleShares"("CreatedAt");

CREATE INDEX IF NOT EXISTS "idx_articleviews_articleid" ON "ArticleViews"("ArticleId");
CREATE INDEX IF NOT EXISTS "idx_articleviews_userid" ON "ArticleViews"("UserId");
CREATE INDEX IF NOT EXISTS "idx_articleviews_createdat" ON "ArticleViews"("CreatedAt");
CREATE INDEX IF NOT EXISTS "idx_articleviews_country" ON "ArticleViews"("Country");

CREATE INDEX IF NOT EXISTS "idx_articlecomments_articleid" ON "ArticleComments"("ArticleId");
CREATE INDEX IF NOT EXISTS "idx_articlecomments_userid" ON "ArticleComments"("UserId");
CREATE INDEX IF NOT EXISTS "idx_articlecomments_parentid" ON "ArticleComments"("ParentCommentId");
CREATE INDEX IF NOT EXISTS "idx_articlecomments_isapproved" ON "ArticleComments"("IsApproved");

-- ============================================================================
-- SECTION 18: VUES MÉTIER POUR ARTICLES ET CONTENU
-- ============================================================================

-- Vue des posts publiés avec leurs traductions
CREATE OR REPLACE VIEW "PublishedPostsWithTranslations" AS
SELECT 
    p."Id",
    p."UserId", 
    p."PublishedAt",
    p."TargetPlatforms",
    pt."Locale",
    pt."Title",
    pt."Content",
    pt."Excerpt",
    u."FirstName" || ' ' || u."LastName" AS "AuthorName",
    u."AvatarUrl" AS "AuthorAvatar"
FROM "Posts" p
INNER JOIN "PostTranslations" pt ON p."Id" = pt."PostId"
INNER JOIN "Users" u ON p."UserId" = u."Id"
WHERE p."IsPublished" = TRUE 
AND p."Status" = 'published';

-- Vue des articles publiés avec leurs traductions et métadonnées
CREATE OR REPLACE VIEW "PublishedArticlesWithDetails" AS
SELECT 
    a."Id",
    a."AuthorId",
    u."FirstName" || ' ' || u."LastName" AS "AuthorName",
    u."AvatarUrl" AS "AuthorAvatar",
    a."CategoryId",
    a."ReadingTimeMinutes",
    a."ViewCount",
    a."LikeCount",
    a."ShareCount",
    a."CommentCount",
    a."PublishedAt",
    a."CreatedAt",
    at."Locale",
    at."Title",
    at."Subtitle",
    at."Excerpt",
    at."Slug",
    at."MetaTitle",
    at."MetaDescription",
    cat_trans."Name" AS "CategoryName",
    cat_trans."Slug" AS "CategorySlug",
    cat."Color" AS "CategoryColor",
    cat."Icon" AS "CategoryIcon"
FROM "Articles" a
INNER JOIN "ArticleTranslations" at ON a."Id" = at."ArticleId"
INNER JOIN "Users" u ON a."AuthorId" = u."Id"
INNER JOIN "ArticleCategories" cat ON a."CategoryId" = cat."Id"
INNER JOIN "ArticleCategoryTranslations" cat_trans ON cat."Id" = cat_trans."CategoryId" AND cat_trans."Locale" = at."Locale"
WHERE a."Status" = 'published' 
AND a."PublishedAt" <= CURRENT_TIMESTAMP;

-- Vue des articles populaires avec statistiques
CREATE OR REPLACE VIEW "PopularArticles" AS
SELECT 
    a."Id",
    at."Locale",
    at."Title",
    at."Slug",
    a."ReadingTimeMinutes",
    a."ViewCount",
    a."LikeCount",
    a."ShareCount",
    a."CommentCount",
    a."PublishedAt",
    u."FirstName" || ' ' || u."LastName" AS "AuthorName",
    cat_trans."Name" AS "CategoryName",
    -- Score de popularité calculé
    (
        a."ViewCount" * 1 + 
        a."LikeCount" * 5 + 
        a."ShareCount" * 10 + 
        a."CommentCount" * 3
    ) AS "PopularityScore",
    -- Articles récents (bonus de fraîcheur)
    CASE 
        WHEN a."PublishedAt" > CURRENT_TIMESTAMP - INTERVAL '7 days' THEN 1.5
        WHEN a."PublishedAt" > CURRENT_TIMESTAMP - INTERVAL '30 days' THEN 1.2
        ELSE 1.0
    END AS "FreshnessBoost"
FROM "Articles" a
INNER JOIN "ArticleTranslations" at ON a."Id" = at."ArticleId"
INNER JOIN "Users" u ON a."AuthorId" = u."Id"
INNER JOIN "ArticleCategories" cat ON a."CategoryId" = cat."Id"
INNER JOIN "ArticleCategoryTranslations" cat_trans ON cat."Id" = cat_trans."CategoryId" AND cat_trans."Locale" = at."Locale"
WHERE a."Status" = 'published';

-- Vue des statistiques par catégorie
CREATE OR REPLACE VIEW "CategoryStatistics" AS
SELECT 
    cat."Id" AS "CategoryId",
    cat."Code" AS "CategoryCode",
    cat_trans."Locale",
    cat_trans."Name" AS "CategoryName",
    cat_trans."Slug" AS "CategorySlug",
    COUNT(a."Id") AS "ArticleCount",
    SUM(a."ViewCount") AS "TotalViews",
    SUM(a."LikeCount") AS "TotalLikes",
    SUM(a."ShareCount") AS "TotalShares",
    AVG(a."ReadingTimeMinutes") AS "AverageReadingTime",
    MAX(a."PublishedAt") AS "LastArticlePublished"
FROM "ArticleCategories" cat
INNER JOIN "ArticleCategoryTranslations" cat_trans ON cat."Id" = cat_trans."CategoryId"
LEFT JOIN "Articles" a ON cat."Id" = a."CategoryId" AND a."Status" = 'published'
WHERE cat."IsActive" = TRUE
GROUP BY cat."Id", cat."Code", cat_trans."Locale", cat_trans."Name", cat_trans."Slug";

-- Vue des utilisateurs actifs avec leurs rôles traduits
CREATE OR REPLACE VIEW "ActiveUsersWithRoles" AS
SELECT 
    u."Id",
    u."Email",
    u."FirstName",
    u."LastName",
    u."DisplayName",
    u."AvatarUrl",
    u."Locale",
    u."LastSeenAt",
    r."Code" AS "RoleCode",
    rt."Label" AS "RoleLabel",
    c."Name" AS "CompanyName"
FROM "Users" u
INNER JOIN "Roles" r ON u."RoleId" = r."Id"
LEFT JOIN "RoleTranslations" rt ON r."Id" = rt."RoleId" AND rt."Locale" = u."Locale"
LEFT JOIN "Companies" c ON u."CompanyId" = c."Id"
WHERE u."IsActive" = TRUE 
AND u."IsDeleted" = FALSE;

-- Vue des statistiques de publication par plateforme
CREATE OR REPLACE VIEW "PublishingStatsByPlatform" AS
SELECT 
    "Platform",
    COUNT(*) AS "TotalPublications",
    SUM(CASE WHEN "Status" = 'success' THEN 1 ELSE 0 END) AS "SuccessfulPublications",
    SUM(CASE WHEN "Status" = 'failed' THEN 1 ELSE 0 END) AS "FailedPublications",
    ROUND(
        100.0 * SUM(CASE WHEN "Status" = 'success' THEN 1 ELSE 0 END) / COUNT(*), 
        2
    ) AS "SuccessRate",
    MAX("CreatedAt") AS "LastPublication"
FROM "SocialMediaPublishLogs"
WHERE "CreatedAt" >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY "Platform";

-- Vue des fonctionnalités par plan avec traductions
CREATE OR REPLACE VIEW "PlanFeaturesWithTranslations" AS
SELECT 
    sp."Id" AS "PlanId",
    sp."Code" AS "PlanCode",
    spt."Name" AS "PlanName",
    pf."FeatureCode",
    pft."Name" AS "FeatureName",
    pft."Description" AS "FeatureDescription",
    pf."IsEnabled",
    pf."Limit",
    pf."LimitPeriod",
    spt."Locale"
FROM "SubscriptionPlans" sp
INNER JOIN "SubscriptionPlanTranslations" spt ON sp."Id" = spt."PlanId"
INNER JOIN "PlanFeatures" pf ON sp."Id" = pf."PlanId"
LEFT JOIN "PlanFeatureTranslations" pft ON pf."Id" = pft."PlanFeatureId" AND pft."Locale" = spt."Locale"
WHERE sp."IsActive" = TRUE;

-- ============================================================================
-- SECTION 18: SYSTÈME D'ARTICLES DE BLOG MULTILINGUES
-- ============================================================================

-- Table des catégories d'articles
CREATE TABLE IF NOT EXISTS "ArticleCategories" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "Code" VARCHAR(100) UNIQUE NOT NULL, -- reseaux-sociaux, marketing-digital, etc.
    "Color" VARCHAR(7) NULL, -- Couleur hex pour affichage (#FF5733)
    "Icon" VARCHAR(50) NULL, -- Classe CSS ou nom d'icône
    "DisplayOrder" INTEGER NOT NULL DEFAULT 0,
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Traductions des catégories
CREATE TABLE IF NOT EXISTS "ArticleCategoryTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "CategoryId" UUID NOT NULL REFERENCES "ArticleCategories"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Name" VARCHAR(100) NOT NULL,
    "Description" TEXT NULL,
    "Slug" VARCHAR(150) NOT NULL, -- reseaux-sociaux, social-networks, etc.
    UNIQUE("CategoryId", "Locale")
);

-- Table des tags
CREATE TABLE IF NOT EXISTS "ArticleTags" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "Code" VARCHAR(100) UNIQUE NOT NULL, -- automation, authenticite, social-media, etc.
    "Color" VARCHAR(7) NULL, -- Couleur pour affichage
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Traductions des tags
CREATE TABLE IF NOT EXISTS "ArticleTagTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "TagId" UUID NOT NULL REFERENCES "ArticleTags"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Name" VARCHAR(100) NOT NULL,
    "Slug" VARCHAR(150) NOT NULL, -- automation, automatisation, etc.
    UNIQUE("TagId", "Locale")
);

-- Table principale des articles
CREATE TABLE IF NOT EXISTS "Articles" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "AuthorId" UUID NOT NULL REFERENCES "Users"("Id"),
    "CategoryId" UUID NOT NULL REFERENCES "ArticleCategories"("Id"),
    "Status" VARCHAR(50) NOT NULL DEFAULT 'draft', -- draft, published, archived, scheduled
    "Priority" INTEGER NOT NULL DEFAULT 0, -- 0=normal, 1=featured, 2=trending
    "ReadingTimeMinutes" INTEGER NOT NULL DEFAULT 5,
    "ViewCount" INTEGER NOT NULL DEFAULT 0,
    "LikeCount" INTEGER NOT NULL DEFAULT 0,
    "ShareCount" INTEGER NOT NULL DEFAULT 0,
    "CommentCount" INTEGER NOT NULL DEFAULT 0,
    "FeaturedImageId" UUID NULL REFERENCES "MediaUploads"("Id"),
    "ScheduledDate" TIMESTAMP NULL, -- Pour publication programmée
    "PublishedAt" TIMESTAMP NULL,
    "LastModifiedBy" UUID NULL REFERENCES "Users"("Id"),
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Traductions des articles
CREATE TABLE IF NOT EXISTS "ArticleTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "ArticleId" UUID NOT NULL REFERENCES "Articles"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Title" VARCHAR(500) NOT NULL,
    "Subtitle" VARCHAR(500) NULL,
    "Excerpt" TEXT NOT NULL, -- Description courte pour preview
    "Content" TEXT NOT NULL, -- Contenu complet de l'article
    "Slug" VARCHAR(255) NOT NULL, -- URL-friendly slug
    
    -- SEO et métadonnées
    "MetaTitle" VARCHAR(70) NULL, -- Titre SEO (max 70 chars)
    "MetaDescription" VARCHAR(160) NULL, -- Description SEO (max 160 chars)
    "MetaKeywords" VARCHAR(255) NULL,
    "OpenGraphTitle" VARCHAR(100) NULL, -- Titre pour partage social
    "OpenGraphDescription" VARCHAR(200) NULL, -- Description pour partage social
    
    -- Contenu structuré
    "TableOfContents" JSONB NULL, -- Sommaire généré automatiquement
    "ReadingProgress" JSONB NULL, -- Points de progression pour tracking
    
    UNIQUE("ArticleId", "Locale"),
    UNIQUE("Slug", "Locale") -- URL unique par langue
);

-- Association many-to-many articles et tags
CREATE TABLE IF NOT EXISTS "ArticleTagAssociations" (
    "ArticleId" UUID REFERENCES "Articles"("Id") ON DELETE CASCADE,
    "TagId" UUID REFERENCES "ArticleTags"("Id") ON DELETE CASCADE,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY("ArticleId", "TagId")
);

-- Likes d'articles
CREATE TABLE IF NOT EXISTS "ArticleLikes" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "ArticleId" UUID NOT NULL REFERENCES "Articles"("Id") ON DELETE CASCADE,
    "UserId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE("ArticleId", "UserId")
);

-- Partages d'articles
CREATE TABLE IF NOT EXISTS "ArticleShares" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "ArticleId" UUID NOT NULL REFERENCES "Articles"("Id") ON DELETE CASCADE,
    "UserId" UUID NULL REFERENCES "Users"("Id") ON DELETE SET NULL,
    "Platform" VARCHAR(50) NOT NULL, -- facebook, twitter, linkedin, email, etc.
    "ShareUrl" VARCHAR(500) NULL,
    "IpAddress" INET NULL,
    "UserAgent" TEXT NULL,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Vues d'articles (tracking analytics)
CREATE TABLE IF NOT EXISTS "ArticleViews" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "ArticleId" UUID NOT NULL REFERENCES "Articles"("Id") ON DELETE CASCADE,
    "UserId" UUID NULL REFERENCES "Users"("Id") ON DELETE SET NULL,
    "SessionId" VARCHAR(100) NULL,
    "IpAddress" INET NULL,
    "UserAgent" TEXT NULL,
    "RefererUrl" VARCHAR(500) NULL,
    "Country" VARCHAR(100) NULL,
    "Region" VARCHAR(100) NULL,
    "City" VARCHAR(100) NULL,
    "Device" VARCHAR(50) NULL,
    "Browser" VARCHAR(50) NULL,
    "Os" VARCHAR(50) NULL,
    "ReadingTimeSeconds" INTEGER NULL, -- Temps passé sur l'article
    "ReadingProgress" INTEGER NULL, -- Pourcentage lu (0-100)
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Commentaires d'articles
CREATE TABLE IF NOT EXISTS "ArticleComments" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "ArticleId" UUID NOT NULL REFERENCES "Articles"("Id") ON DELETE CASCADE,
    "UserId" UUID NOT NULL REFERENCES "Users"("Id") ON DELETE CASCADE,
    "ParentCommentId" UUID NULL REFERENCES "ArticleComments"("Id") ON DELETE SET NULL,
    "Content" TEXT NOT NULL,
    "IsApproved" BOOLEAN NOT NULL DEFAULT FALSE,
    "IsDeleted" BOOLEAN NOT NULL DEFAULT FALSE,
    "LikeCount" INTEGER NOT NULL DEFAULT 0,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Collections/Séries d'articles
CREATE TABLE IF NOT EXISTS "ArticleCollections" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "Code" VARCHAR(100) UNIQUE NOT NULL,
    "CreatorId" UUID NOT NULL REFERENCES "Users"("Id"),
    "CoverImageId" UUID NULL REFERENCES "MediaUploads"("Id"),
    "DisplayOrder" INTEGER NOT NULL DEFAULT 0,
    "IsPublic" BOOLEAN NOT NULL DEFAULT TRUE,
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Traductions des collections
CREATE TABLE IF NOT EXISTS "ArticleCollectionTranslations" (
    "Id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "CollectionId" UUID NOT NULL REFERENCES "ArticleCollections"("Id") ON DELETE CASCADE,
    "Locale" VARCHAR(10) NOT NULL REFERENCES "SupportedLanguages"("Code"),
    "Name" VARCHAR(200) NOT NULL,
    "Description" TEXT NULL,
    "Slug" VARCHAR(255) NOT NULL,
    UNIQUE("CollectionId", "Locale"),
    UNIQUE("Slug", "Locale")
);

-- Articles dans les collections
CREATE TABLE IF NOT EXISTS "ArticleCollectionItems" (
    "CollectionId" UUID REFERENCES "ArticleCollections"("Id") ON DELETE CASCADE,
    "ArticleId" UUID REFERENCES "Articles"("Id") ON DELETE CASCADE,
    "DisplayOrder" INTEGER NOT NULL DEFAULT 0,
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY("CollectionId", "ArticleId")
);
-- ============================================================================
-- EXTENSION : SYSTÈME DE CONTACT COMPLET - PUBLIMATIK v3.0
-- ============================================================================
-- Cette extension ajoute un système de contact complet permettant aux utilisateurs
-- de contacter l'administration via un formulaire, avec notifications automatiques
-- par email et dans le tableau de bord admin.
--
-- Basé sur le formulaire de l'image fournie:
-- - Nom complet, Email, Entreprise (optionnel)
-- - Sujet, Message
-- - Notifications admin automatiques
-- - Gestion du statut et suivi des réponses
-- ============================================================================

-- ============================================================================
-- SECTION 1: TABLE PRINCIPALE DES CONTACTS
-- ============================================================================

-- Table principale pour les demandes de contact
CREATE TABLE IF NOT EXISTS "ContactRequests" (
    "Id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Informations de contact (champs du formulaire)
    "FullName" VARCHAR(255) NOT NULL, -- "Nom complet" de l'image
    "Email" VARCHAR(320) NOT NULL, -- "Email" de l'image
    "Company" VARCHAR(255) NULL, -- "Entreprise" (optionnel) de l'image
    "Subject" VARCHAR(500) NOT NULL, -- "Sujet" de l'image
    "Message" TEXT NOT NULL, -- "Message" (grande zone de texte) de l'image
    
    -- Informations additionnelles
    "Phone" VARCHAR(50) NULL, -- Téléphone si fourni
    "UserAgent" TEXT NULL, -- Navigateur utilisateur
    "IpAddress" INET NULL, -- Adresse IP pour sécurité/géolocalisation
    "RefererUrl" VARCHAR(500) NULL, -- Page d'origine
    
    -- Gestion du statut
    "Status" VARCHAR(50) NOT NULL DEFAULT 'new', -- new, in_progress, resolved, archived
    "Priority" VARCHAR(20) NOT NULL DEFAULT 'normal', -- low, normal, high, urgent
    "Category" VARCHAR(100) NULL, -- support, sales, partnership, bug, feature_request
    
    -- Suivi et assignation
    "AssignedToUserId" UUID NULL REFERENCES "Users"("Id"), -- Admin assigné
    "FirstResponseAt" TIMESTAMP NULL, -- Première réponse admin
    "ResolvedAt" TIMESTAMP NULL, -- Date de résolution
    "ResponseCount" INTEGER NOT NULL DEFAULT 0, -- Nombre de réponses
    
    -- Informations système
    "Source" VARCHAR(50) NOT NULL DEFAULT 'website', -- website, mobile_app, api
    "IsSpam" BOOLEAN NOT NULL DEFAULT FALSE, -- Détection spam
    "SpamScore" DECIMAL(3,2) NULL, -- Score spam 0.00-1.00
    "IsArchived" BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Timestamps
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 2: RÉPONSES ET COMMUNICATIONS
-- ============================================================================

-- Table pour les réponses administrateur
CREATE TABLE IF NOT EXISTS "ContactResponses" (
    "Id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "ContactRequestId" UUID NOT NULL REFERENCES "ContactRequests"("Id") ON DELETE CASCADE,
    
    -- Réponse
    "ResponderId" UUID NOT NULL REFERENCES "Users"("Id"), -- Admin qui répond
    "Subject" VARCHAR(500) NOT NULL, -- Sujet de la réponse
    "Message" TEXT NOT NULL, -- Message de réponse
    "MessageType" VARCHAR(50) NOT NULL DEFAULT 'response', -- response, note, escalation
    
    -- Statut de la communication
    "IsPublic" BOOLEAN NOT NULL DEFAULT TRUE, -- Visible par le demandeur
    "IsSent" BOOLEAN NOT NULL DEFAULT FALSE, -- Email envoyé
    "SentAt" TIMESTAMP NULL, -- Heure d'envoi
    "EmailMessageId" VARCHAR(255) NULL, -- ID du message email
    
    -- Métadonnées
    "ResponseTime" INTEGER NULL, -- Temps de réponse en minutes
    "Attachments" JSONB NULL, -- Pièces jointes éventuelles
    
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 3: NOTIFICATIONS ET ALERTES ADMIN
-- ============================================================================

-- Table des notifications admin pour nouveaux contacts
CREATE TABLE IF NOT EXISTS "ContactNotifications" (
    "Id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "ContactRequestId" UUID NOT NULL REFERENCES "ContactRequests"("Id") ON DELETE CASCADE,
    
    -- Notification
    "NotificationType" VARCHAR(50) NOT NULL, -- new_contact, urgent_contact, follow_up_due
    "Title" VARCHAR(255) NOT NULL, -- "Nouvelle demande de contact"
    "Message" TEXT NOT NULL, -- Contenu de la notification
    "RecipientUserId" UUID NULL REFERENCES "Users"("Id"), -- Admin destinataire (NULL = tous)
    
    -- Statut notification
    "IsRead" BOOLEAN NOT NULL DEFAULT FALSE,
    "ReadAt" TIMESTAMP NULL,
    "ReadBy" UUID NULL REFERENCES "Users"("Id"),
    
    -- Configuration d'envoi
    "SendEmail" BOOLEAN NOT NULL DEFAULT TRUE, -- Envoyer par email
    "EmailSent" BOOLEAN NOT NULL DEFAULT FALSE, -- Email envoyé
    "SendDashboard" BOOLEAN NOT NULL DEFAULT TRUE, -- Afficher dans dashboard
    
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 4: CONFIGURATION ET TEMPLATES
-- ============================================================================

-- Configuration des notifications de contact
CREATE TABLE IF NOT EXISTS "ContactSettings" (
    "Id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "Key" VARCHAR(100) UNIQUE NOT NULL,
    "Value" TEXT NOT NULL,
    "Description" TEXT NULL,
    "Category" VARCHAR(50) NOT NULL DEFAULT 'general', -- general, email, dashboard, spam
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedBy" UUID NULL REFERENCES "Users"("Id")
);

-- Templates d'emails pour les réponses automatiques
CREATE TABLE IF NOT EXISTS "ContactEmailTemplates" (
    "Id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "Code" VARCHAR(100) UNIQUE NOT NULL, -- auto_reply, first_response, resolution, etc.
    "Name" VARCHAR(255) NOT NULL,
    "Subject" VARCHAR(500) NOT NULL, -- Peut contenir des variables {{nom}}, {{sujet}}
    "BodyHtml" TEXT NOT NULL, -- Template HTML avec variables
    "BodyText" TEXT NOT NULL, -- Version texte
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "IsDefault" BOOLEAN NOT NULL DEFAULT FALSE,
    "Category" VARCHAR(50) NULL, -- support, sales, general
    "CreatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 5: INDEX OPTIMISÉS POUR PERFORMANCE
-- ============================================================================

-- Index sur ContactRequests
CREATE INDEX IF NOT EXISTS "idx_contactrequests_status" ON "ContactRequests"("Status");
CREATE INDEX IF NOT EXISTS "idx_contactrequests_priority" ON "ContactRequests"("Priority");
CREATE INDEX IF NOT EXISTS "idx_contactrequests_createdat" ON "ContactRequests"("CreatedAt");
CREATE INDEX IF NOT EXISTS "idx_contactrequests_email" ON "ContactRequests"("Email");
CREATE INDEX IF NOT EXISTS "idx_contactrequests_assignedto" ON "ContactRequests"("AssignedToUserId");
CREATE INDEX IF NOT EXISTS "idx_contactrequests_status_priority" ON "ContactRequests"("Status", "Priority");
CREATE INDEX IF NOT EXISTS "idx_contactrequests_isarchived" ON "ContactRequests"("IsArchived");
CREATE INDEX IF NOT EXISTS "idx_contactrequests_category" ON "ContactRequests"("Category");

-- Index pour recherche full-text dans les contacts
CREATE INDEX IF NOT EXISTS "idx_contactrequests_fullname_fulltext" ON "ContactRequests" USING gin(to_tsvector('french', "FullName"));
CREATE INDEX IF NOT EXISTS "idx_contactrequests_subject_fulltext" ON "ContactRequests" USING gin(to_tsvector('french', "Subject"));
CREATE INDEX IF NOT EXISTS "idx_contactrequests_message_fulltext" ON "ContactRequests" USING gin(to_tsvector('french', "Message"));

-- Index sur ContactResponses
CREATE INDEX IF NOT EXISTS "idx_contactresponses_contactid" ON "ContactResponses"("ContactRequestId");
CREATE INDEX IF NOT EXISTS "idx_contactresponses_responderid" ON "ContactResponses"("ResponderId");
CREATE INDEX IF NOT EXISTS "idx_contactresponses_createdat" ON "ContactResponses"("CreatedAt");
CREATE INDEX IF NOT EXISTS "idx_contactresponses_ispublic" ON "ContactResponses"("IsPublic");

-- Index sur ContactNotifications
CREATE INDEX IF NOT EXISTS "idx_contactnotifications_contactid" ON "ContactNotifications"("ContactRequestId");
CREATE INDEX IF NOT EXISTS "idx_contactnotifications_recipientid" ON "ContactNotifications"("RecipientUserId");
CREATE INDEX IF NOT EXISTS "idx_contactnotifications_isread" ON "ContactNotifications"("IsRead");
CREATE INDEX IF NOT EXISTS "idx_contactnotifications_type" ON "ContactNotifications"("NotificationType");
CREATE INDEX IF NOT EXISTS "idx_contactnotifications_createdat" ON "ContactNotifications"("CreatedAt");

-- ============================================================================
-- SECTION 6: VUES MÉTIER POUR LE DASHBOARD ADMIN
-- ============================================================================

-- Vue pour le dashboard admin des contacts
CREATE OR REPLACE VIEW "AdminContactDashboard" AS
SELECT 
    cr."Id",
    cr."FullName",
    cr."Email", 
    cr."Company",
    cr."Subject",
    LEFT(cr."Message", 150) || 
        CASE WHEN LENGTH(cr."Message") > 150 THEN '...' ELSE '' END AS "MessagePreview",
    cr."Status",
    cr."Priority",
    cr."Category",
    cr."CreatedAt",
    cr."UpdatedAt",
    
    -- Informations d'assignation
    assigned_user."FirstName" || ' ' || assigned_user."LastName" AS "AssignedToName",
    cr."FirstResponseAt",
    cr."ResponseCount",
    
    -- Calculs temporels
    CASE 
        WHEN cr."Status" = 'resolved' THEN 
            EXTRACT(EPOCH FROM (cr."ResolvedAt" - cr."CreatedAt")) / 3600
        ELSE 
            EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - cr."CreatedAt")) / 3600
    END AS "AgeInHours",
    
    -- Priorité visuelle
    CASE cr."Priority"
        WHEN 'urgent' THEN 1
        WHEN 'high' THEN 2  
        WHEN 'normal' THEN 3
        WHEN 'low' THEN 4
    END AS "PriorityOrder",
    
    -- Statut de suivi
    CASE 
        WHEN cr."Status" = 'new' AND cr."CreatedAt" < CURRENT_TIMESTAMP - INTERVAL '2 hours' THEN 'overdue'
        WHEN cr."Status" = 'in_progress' AND cr."UpdatedAt" < CURRENT_TIMESTAMP - INTERVAL '24 hours' THEN 'stale'
        ELSE cr."Status"
    END AS "UrgencyStatus"
    
FROM "ContactRequests" cr
LEFT JOIN "Users" assigned_user ON cr."AssignedToUserId" = assigned_user."Id"
WHERE cr."IsArchived" = FALSE
ORDER BY cr."Priority" = 'urgent' DESC, 
         cr."CreatedAt" DESC;

-- Vue des statistiques de contact
CREATE OR REPLACE VIEW "ContactStatistics" AS
SELECT 
    -- Statistiques générales
    COUNT(*) AS "TotalRequests",
    COUNT(CASE WHEN "Status" = 'new' THEN 1 END) AS "NewRequests", 
    COUNT(CASE WHEN "Status" = 'in_progress' THEN 1 END) AS "InProgressRequests",
    COUNT(CASE WHEN "Status" = 'resolved' THEN 1 END) AS "ResolvedRequests",
    COUNT(CASE WHEN "Priority" = 'urgent' THEN 1 END) AS "UrgentRequests",
    
    -- Statistiques temporelles (dernières 24h)
    COUNT(CASE WHEN "CreatedAt" >= CURRENT_TIMESTAMP - INTERVAL '24 hours' THEN 1 END) AS "RequestsLast24Hours",
    COUNT(CASE WHEN "CreatedAt" >= CURRENT_TIMESTAMP - INTERVAL '7 days' THEN 1 END) AS "RequestsLastWeek",
    
    -- Temps de réponse moyen
    AVG(
        CASE WHEN "FirstResponseAt" IS NOT NULL THEN 
            EXTRACT(EPOCH FROM ("FirstResponseAt" - "CreatedAt")) / 3600
        END
    ) AS "AverageResponseTimeHours",
    
    -- Temps de résolution moyen  
    AVG(
        CASE WHEN "ResolvedAt" IS NOT NULL THEN
            EXTRACT(EPOCH FROM ("ResolvedAt" - "CreatedAt")) / 3600
        END
    ) AS "AverageResolutionTimeHours"
    
FROM "ContactRequests"
WHERE "IsArchived" = FALSE;

-- Vue des notifications non lues pour le dashboard
CREATE OR REPLACE VIEW "UnreadContactNotifications" AS
SELECT 
    cn."Id",
    cn."ContactRequestId",
    cn."Title",
    cn."Message",
    cn."NotificationType",
    cn."CreatedAt",
    
    -- Informations sur le contact associé
    cr."FullName" AS "ContactFullName",
    cr."Email" AS "ContactEmail",
    cr."Subject" AS "ContactSubject",
    cr."Priority" AS "ContactPriority",
    
    -- Priorité d'affichage
    CASE cn."NotificationType"
        WHEN 'urgent_contact' THEN 1
        WHEN 'new_contact' THEN 2
        WHEN 'follow_up_due' THEN 3
        ELSE 4
    END AS "DisplayOrder"
    
FROM "ContactNotifications" cn
INNER JOIN "ContactRequests" cr ON cn."ContactRequestId" = cr."Id"
WHERE cn."IsRead" = FALSE
    AND cn."SendDashboard" = TRUE
ORDER BY "DisplayOrder", cn."CreatedAt" DESC;

-- ============================================================================
-- SECTION 7: FONCTIONS UTILITAIRES
-- ============================================================================

-- Fonction pour créer automatiquement les notifications admin
CREATE OR REPLACE FUNCTION create_contact_admin_notifications(
    contact_request_id UUID,
    notification_type VARCHAR(50) DEFAULT 'new_contact'
)
RETURNS VOID AS $$
DECLARE
    contact_rec RECORD;
    admin_user RECORD;
    notification_title TEXT;
    notification_message TEXT;
BEGIN
    -- Récupérer les détails du contact
    SELECT * INTO contact_rec 
    FROM "ContactRequests" 
    WHERE "Id" = contact_request_id;
    
    IF NOT FOUND THEN
        RETURN;
    END IF;
    
    -- Préparer le titre et message selon le type
    CASE notification_type
        WHEN 'new_contact' THEN
            notification_title := 'Nouvelle demande de contact';
            notification_message := format(
                'Nouvelle demande de contact de %s (%s). Sujet: %s. Priorité: %s',
                contact_rec."FullName", contact_rec."Email", 
                contact_rec."Subject", contact_rec."Priority"
            );
        WHEN 'urgent_contact' THEN
            notification_title := '⚠️ Demande URGENTE de contact';
            notification_message := format(
                'URGENT: Demande de contact de %s (%s). Sujet: %s. Nécessite une attention immédiate.',
                contact_rec."FullName", contact_rec."Email", contact_rec."Subject"
            );
        ELSE
            notification_title := 'Notification de contact';
            notification_message := format(
                'Mise à jour du contact de %s (%s)',
                contact_rec."FullName", contact_rec."Email"
            );
    END CASE;
    
    -- Créer les notifications pour les admins
    FOR admin_user IN 
        SELECT u."Id"
        FROM "Users" u
        INNER JOIN "Roles" r ON u."RoleId" = r."Id" 
        WHERE r."Code" IN ('admin', 'superadmin')
        AND u."IsActive" = TRUE
    LOOP
        INSERT INTO "ContactNotifications" (
            "ContactRequestId", "NotificationType", "Title", "Message", 
            "RecipientUserId", "SendEmail", "SendDashboard"
        ) VALUES (
            contact_request_id, notification_type, notification_title, 
            notification_message, admin_user."Id", TRUE, TRUE
        );
    END LOOP;
    
    -- Notification générale (pour tous les admins)
    INSERT INTO "ContactNotifications" (
        "ContactRequestId", "NotificationType", "Title", "Message",
        "RecipientUserId", "SendEmail", "SendDashboard"
    ) VALUES (
        contact_request_id, notification_type, notification_title,
        notification_message, NULL, TRUE, TRUE
    );
    
END;
$$ LANGUAGE plpgsql;

-- Fonction pour calculer le score de spam
CREATE OR REPLACE FUNCTION calculate_spam_score(
    full_name TEXT,
    email TEXT,
    subject TEXT, 
    message TEXT,
    ip_address INET DEFAULT NULL
)
RETURNS DECIMAL(3,2) AS $$
DECLARE
    spam_score DECIMAL(3,2) := 0.0;
    recent_requests INTEGER;
BEGIN
    -- Vérifications basiques anti-spam
    
    -- 1. Email suspect
    IF email ~* '(noreply|no-reply|test|spam|fake|temp)' THEN
        spam_score := spam_score + 0.3;
    END IF;
    
    -- 2. Nom suspect
    IF full_name ~* '^(test|spam|fake|admin|root)' THEN
        spam_score := spam_score + 0.2;
    END IF;
    
    -- 3. Message trop court ou générique
    IF LENGTH(message) < 10 THEN
        spam_score := spam_score + 0.4;
    END IF;
    
    -- 4. Contenu suspect dans le message
    IF message ~* '(viagra|casino|loan|crypto|bitcoin|click here|win money)' THEN
        spam_score := spam_score + 0.5;
    END IF;
    
    -- 5. Trop de demandes récentes de la même IP
    IF ip_address IS NOT NULL THEN
        SELECT COUNT(*) INTO recent_requests
        FROM "ContactRequests"
        WHERE "IpAddress" = ip_address 
        AND "CreatedAt" >= CURRENT_TIMESTAMP - INTERVAL '1 hour';
        
        IF recent_requests > 3 THEN
            spam_score := spam_score + 0.6;
        END IF;
    END IF;
    
    -- 6. Trop de demandes du même email
    SELECT COUNT(*) INTO recent_requests
    FROM "ContactRequests"
    WHERE "Email" = email
    AND "CreatedAt" >= CURRENT_TIMESTAMP - INTERVAL '24 hours';
    
    IF recent_requests > 2 THEN
        spam_score := spam_score + 0.4;
    END IF;
    
    -- Limiter à 1.00 maximum
    IF spam_score > 1.0 THEN
        spam_score := 1.0;
    END IF;
    
    RETURN spam_score;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- SECTION 8: TRIGGERS AUTOMATIQUES
-- ============================================================================

-- Trigger pour mise à jour automatique du timestamp
CREATE OR REPLACE FUNCTION update_contact_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW."UpdatedAt" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour notifications automatiques lors de nouveaux contacts
CREATE OR REPLACE FUNCTION handle_new_contact_request()
RETURNS TRIGGER AS $$
BEGIN
    -- Calculer le score de spam
    NEW."SpamScore" = calculate_spam_score(
        NEW."FullName", NEW."Email", NEW."Subject", 
        NEW."Message", NEW."IpAddress"
    );
    
    -- Marquer comme spam si score élevé
    IF NEW."SpamScore" >= 0.7 THEN
        NEW."IsSpam" = TRUE;
        NEW."Status" = 'archived'; -- Auto-archiver le spam
    END IF;
    
    -- Déterminer la priorité automatiquement
    IF NEW."Priority" = 'normal' THEN -- Seulement si pas déjà définie
        IF NEW."Subject" ~* '(urgent|asap|emergency|bug|down|broken)' THEN
            NEW."Priority" = 'high';
        ELSIF NEW."Subject" ~* '(critical|immediately|help|problem|error)' THEN
            NEW."Priority" = 'urgent';
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour gérer les notifications après insertion
CREATE OR REPLACE FUNCTION handle_contact_notifications()
RETURNS TRIGGER AS $$
BEGIN
    -- Ne pas notifier si c'est du spam
    IF NEW."IsSpam" = FALSE THEN
        -- Créer les notifications selon la priorité
        IF NEW."Priority" = 'urgent' THEN
            PERFORM create_contact_admin_notifications(NEW."Id", 'urgent_contact');
        ELSE
            PERFORM create_contact_admin_notifications(NEW."Id", 'new_contact');
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour mettre à jour les compteurs de réponses
CREATE OR REPLACE FUNCTION update_contact_response_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Nouvelle réponse
        UPDATE "ContactRequests" 
        SET "ResponseCount" = "ResponseCount" + 1,
            "FirstResponseAt" = CASE 
                WHEN "FirstResponseAt" IS NULL THEN NEW."CreatedAt"
                ELSE "FirstResponseAt"
            END,
            "UpdatedAt" = CURRENT_TIMESTAMP
        WHERE "Id" = NEW."ContactRequestId";
        
        -- Si c'est la première réponse, changer le statut
        UPDATE "ContactRequests"
        SET "Status" = 'in_progress'
        WHERE "Id" = NEW."ContactRequestId" 
        AND "Status" = 'new';
        
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Création des triggers
CREATE TRIGGER trg_contactrequests_updatedat
    BEFORE UPDATE ON "ContactRequests"
    FOR EACH ROW EXECUTE FUNCTION update_contact_updated_at();

CREATE TRIGGER trg_contactrequests_new
    BEFORE INSERT ON "ContactRequests" 
    FOR EACH ROW EXECUTE FUNCTION handle_new_contact_request();

CREATE TRIGGER trg_contactrequests_notifications
    AFTER INSERT ON "ContactRequests"
    FOR EACH ROW EXECUTE FUNCTION handle_contact_notifications();

CREATE TRIGGER trg_contactresponses_count
    AFTER INSERT ON "ContactResponses"
    FOR EACH ROW EXECUTE FUNCTION update_contact_response_count();

-- ============================================================================
-- SECTION 10: COMMENTAIRES ET DOCUMENTATION
-- ============================================================================

COMMENT ON TABLE "ContactRequests" IS 'Demandes de contact depuis le formulaire public avec gestion complète du workflow admin';
COMMENT ON TABLE "ContactResponses" IS 'Réponses administrateur aux demandes de contact avec suivi email';
COMMENT ON TABLE "ContactNotifications" IS 'Notifications dashboard et email pour les admins lors de nouveaux contacts';
COMMENT ON TABLE "ContactSettings" IS 'Configuration du système de contact (spam, emails, dashboard)';
COMMENT ON TABLE "ContactEmailTemplates" IS 'Templates d''emails pour réponses automatiques et notifications';

COMMENT ON VIEW "AdminContactDashboard" IS 'Vue dashboard admin avec tous les contacts, priorités et statuts de suivi';
COMMENT ON VIEW "ContactStatistics" IS 'Statistiques temps réel des contacts pour metrics et reporting';
COMMENT ON VIEW "UnreadContactNotifications" IS 'Notifications non lues pour affichage dans le dashboard admin';

COMMENT ON FUNCTION create_contact_admin_notifications(UUID, VARCHAR) IS 'Créer automatiquement les notifications admin pour un nouveau contact';
COMMENT ON FUNCTION calculate_spam_score(TEXT, TEXT, TEXT, TEXT, INET) IS 'Calculer le score anti-spam d''une demande de contact (0.0 à 1.0)';

-- ============================================================================
-- FIN DU SYSTÈME DE CONTACT COMPLET
-- ============================================================================

-- Note: Ce système fournit une solution complète pour :
-- 1. Formulaire de contact public (champs de l'image)
-- 2. Notifications automatiques admin (email + dashboard)  
-- 3. Gestion anti-spam
-- 4. Workflow de traitement des demandes
-- 5. Templates d'emails personnalisables
-- 6. Analytics et reporting
-- 7. Interface admin avec priorités et statuts

-- ============================================================================
-- SECTION 19: INDEX OPTIMISÉS POUR ARTICLES
-- ============================================================================

-- Index sur ArticleCategories
CREATE INDEX IF NOT EXISTS "idx_articlecategories_code" ON "ArticleCategories"("Code");
CREATE INDEX IF NOT EXISTS "idx_articlecategories_isactive" ON "ArticleCategories"("IsActive");
CREATE INDEX IF NOT EXISTS "idx_articlecategories_displayorder" ON "ArticleCategories"("DisplayOrder");

-- Index sur ArticleCategoryTranslations
CREATE INDEX IF NOT EXISTS "idx_articlecategorytranslations_categoryid_locale" ON "ArticleCategoryTranslations"("CategoryId", "Locale");
CREATE INDEX IF NOT EXISTS "idx_articlecategorytranslations_slug_locale" ON "ArticleCategoryTranslations"("Slug", "Locale");
CREATE INDEX IF NOT EXISTS "idx_articlecategorytranslations_name_fulltext" ON "ArticleCategoryTranslations" USING gin(to_tsvector('french', "Name"));

-- Index sur ArticleTags
CREATE INDEX IF NOT EXISTS "idx_articletags_code" ON "ArticleTags"("Code");
CREATE INDEX IF NOT EXISTS "idx_articletags_isactive" ON "ArticleTags"("IsActive");

-- Index sur ArticleTagTranslations
CREATE INDEX IF NOT EXISTS "idx_articletagtranslations_tagid_locale" ON "ArticleTagTranslations"("TagId", "Locale");
CREATE INDEX IF NOT EXISTS "idx_articletagtranslations_slug_locale" ON "ArticleTagTranslations"("Slug", "Locale");

-- Index sur Articles (performance critique)
CREATE INDEX IF NOT EXISTS "idx_articles_authorid" ON "Articles"("AuthorId");
CREATE INDEX IF NOT EXISTS "idx_articles_categoryid" ON "Articles"("CategoryId");
CREATE INDEX IF NOT EXISTS "idx_articles_status" ON "Articles"("Status");
CREATE INDEX IF NOT EXISTS "idx_articles_priority" ON "Articles"("Priority");
CREATE INDEX IF NOT EXISTS "idx_articles_publishedat" ON "Articles"("PublishedAt");
CREATE INDEX IF NOT EXISTS "idx_articles_createdat" ON "Articles"("CreatedAt");
CREATE INDEX IF NOT EXISTS "idx_articles_status_publishedat" ON "Articles"("Status", "PublishedAt");
CREATE INDEX IF NOT EXISTS "idx_articles_priority_status" ON "Articles"("Priority", "Status");

-- Index sur ArticleTranslations
CREATE INDEX IF NOT EXISTS "idx_articletranslations_articleid_locale" ON "ArticleTranslations"("ArticleId", "Locale");
CREATE INDEX IF NOT EXISTS "idx_articletranslations_slug_locale" ON "ArticleTranslations"("Slug", "Locale");
CREATE INDEX IF NOT EXISTS "idx_articletranslations_title_fulltext" ON "ArticleTranslations" USING gin(to_tsvector('french', "Title"));
CREATE INDEX IF NOT EXISTS "idx_articletranslations_content_fulltext" ON "ArticleTranslations" USING gin(to_tsvector('french', "Content"));
CREATE INDEX IF NOT EXISTS "idx_articletranslations_excerpt_fulltext" ON "ArticleTranslations" USING gin(to_tsvector('french', "Excerpt"));

-- Index sur ArticleTagAssociations
CREATE INDEX IF NOT EXISTS "idx_articletagassociations_articleid" ON "ArticleTagAssociations"("ArticleId");
CREATE INDEX IF NOT EXISTS "idx_articletagassociations_tagid" ON "ArticleTagAssociations"("TagId");

-- Index sur interactions utilisateurs
CREATE INDEX IF NOT EXISTS "idx_articlelikes_articleid" ON "ArticleLikes"("ArticleId");
CREATE INDEX IF NOT EXISTS "idx_articlelikes_userid" ON "ArticleLikes"("UserId");
CREATE INDEX IF NOT EXISTS "idx_articlelikes_createdat" ON "ArticleLikes"("CreatedAt");

CREATE INDEX IF NOT EXISTS "idx_articleshares_articleid" ON "ArticleShares"("ArticleId");
CREATE INDEX IF NOT EXISTS "idx_articleshares_platform" ON "ArticleShares"("Platform");
CREATE INDEX IF NOT EXISTS "idx_articleshares_createdat" ON "ArticleShares"("CreatedAt");

CREATE INDEX IF NOT EXISTS "idx_articleviews_articleid" ON "ArticleViews"("ArticleId");
CREATE INDEX IF NOT EXISTS "idx_articleviews_userid" ON "ArticleViews"("UserId");
CREATE INDEX IF NOT EXISTS "idx_articleviews_createdat" ON "ArticleViews"("CreatedAt");
CREATE INDEX IF NOT EXISTS "idx_articleviews_country" ON "ArticleViews"("Country");

CREATE INDEX IF NOT EXISTS "idx_articlecomments_articleid" ON "ArticleComments"("ArticleId");
CREATE INDEX IF NOT EXISTS "idx_articlecomments_userid" ON "ArticleComments"("UserId");
CREATE INDEX IF NOT EXISTS "idx_articlecomments_parentid" ON "ArticleComments"("ParentCommentId");
CREATE INDEX IF NOT EXISTS "idx_articlecomments_isapproved" ON "ArticleComments"("IsApproved");

-- ============================================================================
-- SECTION 20: FONCTIONS UTILITAIRES POUR ARTICLES
-- ============================================================================

-- Fonction pour obtenir un texte traduit avec fallback
CREATE OR REPLACE FUNCTION get_i18n_text(
    text_key VARCHAR(255),
    user_locale VARCHAR(10) DEFAULT 'fr',
    fallback_locale VARCHAR(10) DEFAULT 'fr',
    context_name VARCHAR(100) DEFAULT NULL
)
RETURNS TEXT AS $$
DECLARE
    result TEXT;
BEGIN
    -- Essayer d'abord avec la locale demandée
    SELECT "Value" INTO result
    FROM "I18nTexts"
    WHERE "Key" = text_key 
    AND "Locale" = user_locale
    AND ("Context" = context_name OR (context_name IS NULL AND "Context" IS NULL))
    LIMIT 1;
    
    -- Si pas trouvé, essayer avec la locale de fallback
    IF result IS NULL AND user_locale != fallback_locale THEN
        SELECT "Value" INTO result
        FROM "I18nTexts"
        WHERE "Key" = text_key 
        AND "Locale" = fallback_locale
        AND ("Context" = context_name OR (context_name IS NULL AND "Context" IS NULL))
        LIMIT 1;
    END IF;
    
    -- Si toujours pas trouvé, retourner la clé avec indication
    IF result IS NULL THEN
        result := '[MISSING: ' || text_key || ']';
    END IF;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Fonction pour obtenir le slug d'un article avec fallback
CREATE OR REPLACE FUNCTION get_article_slug(
    article_id UUID,
    user_locale VARCHAR(10) DEFAULT 'fr',
    fallback_locale VARCHAR(10) DEFAULT 'en'
)
RETURNS TEXT AS $$
DECLARE
    result TEXT;
BEGIN
    -- Essayer d'abord avec la locale demandée
    SELECT "Slug" INTO result
    FROM "ArticleTranslations"
    WHERE "ArticleId" = article_id 
    AND "Locale" = user_locale
    LIMIT 1;
    
    -- Si pas trouvé, essayer avec la locale de fallback
    IF result IS NULL AND user_locale != fallback_locale THEN
        SELECT "Slug" INTO result
        FROM "ArticleTranslations"
        WHERE "ArticleId" = article_id 
        AND "Locale" = fallback_locale
        LIMIT 1;
    END IF;
    
    -- Si toujours pas trouvé, utiliser l'ID
    IF result IS NULL THEN
        result := article_id::TEXT;
    END IF;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Fonction pour incrémenter le compteur de vues
CREATE OR REPLACE FUNCTION increment_article_views(
    article_id UUID,
    user_id UUID DEFAULT NULL,
    session_id VARCHAR(100) DEFAULT NULL,
    ip_address INET DEFAULT NULL,
    user_agent TEXT DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
    -- Insérer la vue
    INSERT INTO "ArticleViews" (
        "ArticleId", "UserId", "SessionId", "IpAddress", "UserAgent"
    ) VALUES (
        article_id, user_id, session_id, ip_address, user_agent
    );
    
    -- Mettre à jour le compteur dans la table Articles
    UPDATE "Articles" 
    SET "ViewCount" = "ViewCount" + 1 
    WHERE "Id" = article_id;
END;
$$ LANGUAGE plpgsql;

-- Fonction pour mettre à jour automatiquement les timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."UpdatedAt" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- SECTION 23: TRIGGERS POUR MISE À JOUR AUTOMATIQUE
-- ============================================================================

-- Triggers pour UpdatedAt (seulement sur les tables qui en ont besoin)
CREATE TRIGGER trg_update_supportedlanguages_updatedat
    BEFORE UPDATE ON "SupportedLanguages"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_update_i18ntexts_updatedat
    BEFORE UPDATE ON "I18nTexts"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_update_users_updatedat
    BEFORE UPDATE ON "Users"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_update_posts_updatedat
    BEFORE UPDATE ON "Posts"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_update_articles_updatedat
    BEFORE UPDATE ON "Articles"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_update_articlecategories_updatedat
    BEFORE UPDATE ON "ArticleCategories"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_update_articlecollections_updatedat
    BEFORE UPDATE ON "ArticleCollections"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_update_articlecomments_updatedat
    BEFORE UPDATE ON "ArticleComments"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_update_mediauploads_updatedat
    BEFORE UPDATE ON "MediaUploads"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_update_subscriptions_updatedat
    BEFORE UPDATE ON "Subscriptions"
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger pour mettre à jour automatiquement les compteurs d'articles
CREATE OR REPLACE FUNCTION update_article_counters()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Nouvelle interaction
        CASE TG_TABLE_NAME
            WHEN 'ArticleLikes' THEN
                UPDATE "Articles" SET "LikeCount" = "LikeCount" + 1 WHERE "Id" = NEW."ArticleId";
            WHEN 'ArticleShares' THEN
                UPDATE "Articles" SET "ShareCount" = "ShareCount" + 1 WHERE "Id" = NEW."ArticleId";
            WHEN 'ArticleComments' THEN
                IF NEW."IsApproved" = TRUE THEN
                    UPDATE "Articles" SET "CommentCount" = "CommentCount" + 1 WHERE "Id" = NEW."ArticleId";
                END IF;
        END CASE;
    END IF;
    
    IF TG_OP = 'DELETE' THEN
        -- Suppression d'interaction
        CASE TG_TABLE_NAME
            WHEN 'ArticleLikes' THEN
                UPDATE "Articles" SET "LikeCount" = GREATEST("LikeCount" - 1, 0) WHERE "Id" = OLD."ArticleId";
            WHEN 'ArticleShares' THEN
                UPDATE "Articles" SET "ShareCount" = GREATEST("ShareCount" - 1, 0) WHERE "Id" = OLD."ArticleId";
            WHEN 'ArticleComments' THEN
                IF OLD."IsApproved" = TRUE THEN
                    UPDATE "Articles" SET "CommentCount" = GREATEST("CommentCount" - 1, 0) WHERE "Id" = OLD."ArticleId";
                END IF;
        END CASE;
    END IF;
    
    IF TG_OP = 'UPDATE' AND TG_TABLE_NAME = 'ArticleComments' THEN
        -- Changement de statut d'approbation
        IF OLD."IsApproved" != NEW."IsApproved" THEN
            IF NEW."IsApproved" = TRUE THEN
                UPDATE "Articles" SET "CommentCount" = "CommentCount" + 1 WHERE "Id" = NEW."ArticleId";
            ELSE
                UPDATE "Articles" SET "CommentCount" = GREATEST("CommentCount" - 1, 0) WHERE "Id" = NEW."ArticleId";
            END IF;
        END IF;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Création des triggers pour les compteurs d'articles
CREATE TRIGGER trg_update_article_like_counters
    AFTER INSERT OR DELETE ON "ArticleLikes"
    FOR EACH ROW EXECUTE FUNCTION update_article_counters();

CREATE TRIGGER trg_update_article_share_counters
    AFTER INSERT OR DELETE ON "ArticleShares"
    FOR EACH ROW EXECUTE FUNCTION update_article_counters();

CREATE TRIGGER trg_update_article_comment_counters
    AFTER INSERT OR UPDATE OR DELETE ON "ArticleComments"
    FOR EACH ROW EXECUTE FUNCTION update_article_counters();

-- ============================================================================
-- SECTION 24: COMMENTAIRES DE DOCUMENTATION
-- ============================================================================

-- Documentation des tables principales
COMMENT ON TABLE "SupportedLanguages" IS 'Langues supportées par l''application avec configuration RTL/LTR';
COMMENT ON TABLE "I18nTexts" IS 'Table centrale pour tous les textes internationalisés de l''application';
COMMENT ON TABLE "Roles" IS 'Rôles utilisateur avec système de traduction intégré';
COMMENT ON TABLE "Permissions" IS 'Permissions granulaires avec traductions et organisation par modules';
COMMENT ON TABLE "Users" IS 'Utilisateurs avec profil complet, sécurité renforcée et préférences locales';
COMMENT ON TABLE "Companies" IS 'Organisations/entreprises avec profil complet et géolocalisation';
COMMENT ON TABLE "Posts" IS 'Posts/articles avec support complet de traductions multiples';
COMMENT ON TABLE "PostTranslations" IS 'Traductions des posts avec métadonnées SEO par langue';
COMMENT ON TABLE "Articles" IS 'Articles de blog avec métadonnées et compteurs d''interaction';
COMMENT ON TABLE "ArticleTranslations" IS 'Traductions complètes des articles avec SEO par langue';
COMMENT ON TABLE "ArticleCategories" IS 'Catégories d''articles avec support multilingue';
COMMENT ON TABLE "ArticleTags" IS 'Tags d''articles réutilisables avec traductions';
COMMENT ON TABLE "ArticleLikes" IS 'Likes d''articles par utilisateur';
COMMENT ON TABLE "ArticleShares" IS 'Partages d''articles avec tracking des plateformes';
COMMENT ON TABLE "ArticleViews" IS 'Vues d''articles avec analytics détaillées (géolocalisation, device, etc.)';
COMMENT ON TABLE "ArticleComments" IS 'Commentaires d''articles avec threading et modération';
COMMENT ON TABLE "ArticleCollections" IS 'Collections/Séries d''articles thématiques';
COMMENT ON TABLE "MediaUploads" IS 'Gestion avancée des médias avec traitement asynchrone et métadonnées';
COMMENT ON TABLE "PublishingJobQueues" IS 'Queue de publication avec priorités et retry intelligent';
COMMENT ON TABLE "SocialMediaPublishLogs" IS 'Logs détaillés de toutes les publications multi-plateformes';
COMMENT ON TABLE "Notifications" IS 'Système de notifications multi-canal avec traductions';
COMMENT ON TABLE "AnalyticsEvents" IS 'Événements analytics avec géolocalisation et détection device';

-- Documentation des vues
COMMENT ON VIEW "PublishedPostsWithTranslations" IS 'Vue optimisée des posts publiés avec leurs traductions et informations auteur';
COMMENT ON VIEW "PublishedArticlesWithDetails" IS 'Vue optimisée des articles publiés avec toutes leurs métadonnées';
COMMENT ON VIEW "PopularArticles" IS 'Vue des articles populaires avec score de popularité calculé';
COMMENT ON VIEW "CategoryStatistics" IS 'Statistiques agrégées par catégorie d''article';
COMMENT ON VIEW "ActiveUsersWithRoles" IS 'Vue des utilisateurs actifs avec rôles traduits dans leur langue préférée';
COMMENT ON VIEW "PublishingStatsByPlatform" IS 'Statistiques temps réel des publications par plateforme sociale';

-- Documentation des fonctions
COMMENT ON FUNCTION get_i18n_text(VARCHAR, VARCHAR, VARCHAR, VARCHAR) IS 'Récupère un texte traduit avec fallback automatique entre langues';
COMMENT ON FUNCTION get_article_slug(UUID, VARCHAR, VARCHAR) IS 'Récupère le slug d''un article avec fallback automatique entre langues';
COMMENT ON FUNCTION increment_article_views(UUID, UUID, VARCHAR, INET, TEXT) IS 'Incrémente le compteur de vues d''un article avec tracking détaillé';
COMMENT ON FUNCTION update_updated_at_column() IS 'Fonction trigger pour mise à jour automatique des timestamps UpdatedAt';
COMMENT ON FUNCTION update_article_counters() IS 'Fonction trigger pour mise à jour automatique des compteurs d''articles (likes, partages, commentaires)';

-- ============================================================================
-- FIN DU SCHÉMA PUBLIMATIK v3.0 MULTILANGUE AVEC ARTICLES DE BLOG
-- ============================================================================

-- Note: Ce schéma est conçu pour être évolutif et performant
-- Toutes les tables de traduction utilisent des UUID pour la cohérence
-- Les index sont optimisés pour les requêtes multilingues fréquentes
-- Le système permet un fallback automatique entre langues
-- Architecture prête pour la scalabilité horizontale
-- Support complet pour articles de blog avec interactions utilisateurs
-- Système de catégories, tags, collections et commentaires intégré