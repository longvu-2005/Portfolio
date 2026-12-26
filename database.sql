-- ============================================================================
-- Portfolio & Project Gallery Database Schema (Microsoft SQL Server)
-- ============================================================================

-- 1. Create Database (if not exists)
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'PortfolioGalleryDB')
BEGIN
    CREATE DATABASE PortfolioGalleryDB;
END
GO

USE PortfolioGalleryDB;
GO

-- 2. Table: Users (Admin Accounts)
IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Users (
        Id INT IDENTITY(1,1) NOT NULL,
        Username NVARCHAR(50) NOT NULL,
        PasswordHash NVARCHAR(255) NOT NULL,
        FullName NVARCHAR(100) NOT NULL,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_Users PRIMARY KEY CLUSTERED (Id ASC),
        CONSTRAINT UQ_Users_Username UNIQUE (Username)
    );
END
GO

-- 3. Table: Categories
IF OBJECT_ID(N'dbo.Categories', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Categories (
        Id INT IDENTITY(1,1) NOT NULL,
        Name NVARCHAR(100) NOT NULL,
        Slug NVARCHAR(100) NOT NULL,
        CONSTRAINT PK_Categories PRIMARY KEY CLUSTERED (Id ASC),
        CONSTRAINT UQ_Categories_Slug UNIQUE (Slug)
    );
END
GO

-- 4. Table: Projects (Gallery Items, Videos & Project Links)
IF OBJECT_ID(N'dbo.Projects', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Projects (
        Id INT IDENTITY(1,1) NOT NULL,
        Title NVARCHAR(200) NOT NULL,
        Description NVARCHAR(MAX) NULL,
        ImageUrl NVARCHAR(500) NOT NULL,
        MediaType NVARCHAR(10) NOT NULL CONSTRAINT DF_Projects_MediaType DEFAULT N'image',
        ProjectLink NVARCHAR(500) NULL,
        CategoryId INT NOT NULL,
        EventYear INT NULL,
        EventDate DATE NULL,
        Location NVARCHAR(200) NULL,
        IsShowreel BIT NOT NULL CONSTRAINT DF_Projects_IsShowreel DEFAULT 0,
        IsFeatured BIT NOT NULL CONSTRAINT DF_Projects_IsFeatured DEFAULT 0,
        LikeCount INT NOT NULL CONSTRAINT DF_Projects_LikeCount DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_Projects_CreatedAt DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_Projects_UpdatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_Projects PRIMARY KEY CLUSTERED (Id ASC),
        CONSTRAINT FK_Projects_Categories FOREIGN KEY (CategoryId)
            REFERENCES dbo.Categories(Id)
            ON DELETE NO ACTION
            ON UPDATE CASCADE
    );

    CREATE NONCLUSTERED INDEX IX_Projects_CategoryId ON dbo.Projects(CategoryId);
    CREATE NONCLUSTERED INDEX IX_Projects_CreatedAt ON dbo.Projects(CreatedAt DESC);
END
GO

-- Safe ALTER TABLE migrations for existing databases
IF COL_LENGTH(N'dbo.Projects', N'MediaType') IS NULL
BEGIN
    ALTER TABLE dbo.Projects
        ADD MediaType NVARCHAR(10) NOT NULL CONSTRAINT DF_Projects_MediaType DEFAULT N'image';
END
GO

IF COL_LENGTH(N'dbo.Projects', N'EventYear') IS NULL
BEGIN
    ALTER TABLE dbo.Projects
        ADD EventYear INT NULL;
END
GO

IF COL_LENGTH(N'dbo.Projects', N'EventDate') IS NULL
BEGIN
    ALTER TABLE dbo.Projects
        ADD EventDate DATE NULL;
END
GO

IF COL_LENGTH(N'dbo.Projects', N'Location') IS NULL
BEGIN
    ALTER TABLE dbo.Projects
        ADD Location NVARCHAR(200) NULL;
END
GO

IF COL_LENGTH(N'dbo.Projects', N'IsShowreel') IS NULL
BEGIN
    ALTER TABLE dbo.Projects
        ADD IsShowreel BIT NOT NULL CONSTRAINT DF_Projects_IsShowreel DEFAULT 0;
END
GO

IF COL_LENGTH(N'dbo.Projects', N'IsFeatured') IS NULL
BEGIN
    ALTER TABLE dbo.Projects
        ADD IsFeatured BIT NOT NULL CONSTRAINT DF_Projects_IsFeatured DEFAULT 0;
END
GO

IF COL_LENGTH(N'dbo.Projects', N'LikeCount') IS NULL
BEGIN
    ALTER TABLE dbo.Projects
        ADD LikeCount INT NOT NULL CONSTRAINT DF_Projects_LikeCount DEFAULT 0;
END
GO

-- 5. Table: SiteSettings (Global Configuration)
IF OBJECT_ID(N'dbo.SiteSettings', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.SiteSettings (
        Id INT IDENTITY(1,1) NOT NULL,
        SettingKey NVARCHAR(100) NOT NULL,
        SettingValue NVARCHAR(MAX) NOT NULL,
        UpdatedAt DATETIME2 NOT NULL CONSTRAINT DF_SiteSettings_UpdatedAt DEFAULT SYSDATETIME(),
        CONSTRAINT PK_SiteSettings PRIMARY KEY CLUSTERED (Id ASC),
        CONSTRAINT UQ_SiteSettings_SettingKey UNIQUE (SettingKey)
    );
END
ELSE
BEGIN
    ALTER TABLE dbo.SiteSettings ALTER COLUMN SettingValue NVARCHAR(MAX) NOT NULL;
END
GO

-- Seed Default Global Theme
IF NOT EXISTS (SELECT 1 FROM dbo.SiteSettings WHERE SettingKey = N'activeTheme')
BEGIN
    INSERT INTO dbo.SiteSettings (SettingKey, SettingValue)
    VALUES (N'activeTheme', N'violet');
END
GO

-- 6. Table: TimelineItems (Career & Education Timeline)
IF OBJECT_ID(N'dbo.TimelineItems', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.TimelineItems (
        Id INT IDENTITY(1,1) NOT NULL,
        Period NVARCHAR(100) NOT NULL,
        Title NVARCHAR(200) NOT NULL,
        Organization NVARCHAR(200) NOT NULL,
        Description NVARCHAR(MAX) NULL,
        Skills NVARCHAR(500) NULL,
        ItemType NVARCHAR(50) NOT NULL CONSTRAINT DF_TimelineItems_ItemType DEFAULT N'education',
        DisplayOrder INT NOT NULL CONSTRAINT DF_TimelineItems_DisplayOrder DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_TimelineItems_CreatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_TimelineItems PRIMARY KEY CLUSTERED (Id ASC)
    );
END
GO

-- 7. Table: GuestbookEntries (Visitor Guestbook)
IF OBJECT_ID(N'dbo.GuestbookEntries', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.GuestbookEntries (
        Id INT IDENTITY(1,1) NOT NULL,
        AuthorName NVARCHAR(100) NOT NULL,
        Message NVARCHAR(500) NOT NULL,
        IsApproved BIT NOT NULL CONSTRAINT DF_GuestbookEntries_IsApproved DEFAULT 0,
        CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_GuestbookEntries_CreatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_GuestbookEntries PRIMARY KEY CLUSTERED (Id ASC)
    );
END
GO

-- ============================================================================
-- Seed Data
-- ============================================================================

-- Seed Admin Account: admin / Admin@123
IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE Username = N'admin')
BEGIN
    INSERT INTO dbo.Users (Username, PasswordHash, FullName)
    VALUES (
        N'admin',
        N'$2b$10$EpRnTzVlqHNP0.fUbXUwSOyuiXe/QLSUG6xNekdHgTGmrpHEfIoxm',
        N'Portfolio Admin'
    );
END
GO

-- Seed Full Admin Account: long / 123456
IF NOT EXISTS (SELECT 1 FROM dbo.Users WHERE Username = N'long')
BEGIN
    INSERT INTO dbo.Users (Username, PasswordHash, FullName)
    VALUES (
        N'long',
        N'$2a$10$yweolCWqeod/9xudwmluseQ9Th5UxgdWgRQmkoaIdwg4eShQpDsgG',
        N'Long Vũ (Admin)'
    );
END
GO

-- Seed Default Categories
IF NOT EXISTS (SELECT 1 FROM dbo.Categories)
BEGIN
    INSERT INTO dbo.Categories (Name, Slug) VALUES
        (N'Dự án Code', N'du-an-code'),
        (N'Nhiếp ảnh', N'nhiep-anh'),
        (N'Khoảnh khắc', N'khoanh-khac'),
        (N'Thiết kế', N'thiet-ke');
END
GO
