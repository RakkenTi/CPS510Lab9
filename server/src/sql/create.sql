CREATE TABLE Location (
    AreaCode    VARCHAR2(20),
    City        VARCHAR2(50) NOT NULL,
    CONSTRAINT location_pk PRIMARY KEY (AreaCode)
);

CREATE TABLE Branch (
    BranchId    NUMBER,
    BranchName  VARCHAR2(100) NOT NULL,
    Street      VARCHAR2(100) NOT NULL,
    AreaCode    VARCHAR2(20) NOT NULL,
    CONSTRAINT branch_pk PRIMARY KEY (BranchId),
    CONSTRAINT branch_location_fk FOREIGN KEY (AreaCode)
        REFERENCES Location (AreaCode)
);

CREATE TABLE Branch_Contact (
    BranchId        NUMBER,
    ContactNumber   VARCHAR2(20),
    CONSTRAINT branch_contact_pk PRIMARY KEY (BranchId, ContactNumber),
    CONSTRAINT branch_contact_fk FOREIGN KEY (BranchId)
        REFERENCES Branch (BranchId) ON DELETE CASCADE
);

CREATE TABLE Customer (
    CustomerId              NUMBER,
    FirstName               VARCHAR2(50) NOT NULL,
    LastName                VARCHAR2(50) NOT NULL,
    Email                   VARCHAR2(100) NOT NULL,
    DriversLicenseNumber    VARCHAR2(30) NOT NULL,
    RegistrationDate        DATE DEFAULT SYSDATE NOT NULL,
    Street                  VARCHAR2(100) NOT NULL,
    AreaCode                VARCHAR2(20) NOT NULL,
    CONSTRAINT customer_pk PRIMARY KEY (CustomerId),
    CONSTRAINT customer_email_uq UNIQUE (Email),
    CONSTRAINT customer_license_uq UNIQUE (DriversLicenseNumber),
    CONSTRAINT customer_location_fk FOREIGN KEY (AreaCode)
        REFERENCES Location (AreaCode)
);

CREATE TABLE Customer_Phone (
    CustomerId      NUMBER,
    PhoneNumber     VARCHAR2(20),
    CONSTRAINT customer_phone_pk PRIMARY KEY (CustomerId, PhoneNumber),
    CONSTRAINT customer_phone_fk FOREIGN KEY (CustomerId)
        REFERENCES Customer (CustomerId) ON DELETE CASCADE
);

CREATE TABLE Vehicle_Model (
    Model   VARCHAR2(50),
    Make    VARCHAR2(50) NOT NULL,
    CONSTRAINT vehicle_model_pk PRIMARY KEY (Model)
);

CREATE TABLE Vehicle (
    VIN             VARCHAR2(17),
    Model           VARCHAR2(50) NOT NULL,
    Year            NUMBER(4) NOT NULL,
    Mileage         NUMBER(10,2) DEFAULT 0 NOT NULL,
    LicensePlate    VARCHAR2(20) NOT NULL,
    Status          VARCHAR2(20) DEFAULT 'Available' NOT NULL,
    BranchId        NUMBER NOT NULL,
    CONSTRAINT vehicle_pk PRIMARY KEY (VIN),
    CONSTRAINT vehicle_plate_uq UNIQUE (LicensePlate),
    CONSTRAINT vehicle_status_chk CHECK (Status IN ('Available', 'Rented', 'Maintenance', 'Reserved')),
    CONSTRAINT vehicle_model_fk FOREIGN KEY (Model) REFERENCES Vehicle_Model (Model),
    CONSTRAINT vehicle_branch_fk FOREIGN KEY (BranchId) REFERENCES Branch (BranchId)
);

CREATE TABLE Vehicle_Feature (
    VIN         VARCHAR2(17),
    Feature     VARCHAR2(100),
    CONSTRAINT vehicle_feature_pk PRIMARY KEY (VIN, Feature),
    CONSTRAINT vehicle_feature_fk FOREIGN KEY (VIN)
        REFERENCES Vehicle (VIN) ON DELETE CASCADE
);

CREATE TABLE Maintenance_Type (
    Type    VARCHAR2(50),
    Cost    NUMBER(10,2) DEFAULT 0 NOT NULL,
    CONSTRAINT maintenance_type_pk PRIMARY KEY (Type),
    CONSTRAINT maintenance_cost_chk CHECK (Cost >= 0)
);

CREATE TABLE Maintenance_Record (
    MaintenanceId   NUMBER,
    Maint_Date      DATE DEFAULT SYSDATE NOT NULL,
    Type            VARCHAR2(50) NOT NULL,
    VIN             VARCHAR2(17) NOT NULL,
    CONSTRAINT maintenance_record_pk PRIMARY KEY (MaintenanceId),
    CONSTRAINT maintenance_type_fk FOREIGN KEY (Type) REFERENCES Maintenance_Type (Type),
    CONSTRAINT maintenance_vehicle_fk FOREIGN KEY (VIN)
        REFERENCES Vehicle (VIN) ON DELETE CASCADE
);

CREATE TABLE Reservation (
    ReservationId   NUMBER,
    PickupDate      DATE NOT NULL,
    DropoffDate     DATE NOT NULL,
    CustomerId      NUMBER NOT NULL,
    CONSTRAINT reservation_pk PRIMARY KEY (ReservationId),
    CONSTRAINT reservation_dates_chk CHECK (DropoffDate >= PickupDate),
    CONSTRAINT reservation_customer_fk FOREIGN KEY (CustomerId)
        REFERENCES Customer (CustomerId) ON DELETE CASCADE
);

CREATE TABLE Rental (
    RentalId                    NUMBER,
    ReservationId               NUMBER NOT NULL,
    VIN                         VARCHAR2(17) NOT NULL,
    TruePickupDate              DATE NOT NULL,
    TrueDropoffDate             DATE,
    KilometersTravelledBefore   NUMBER(10,2) NOT NULL,
    KilometersTravelledAfter    NUMBER(10,2),
    FuelUsed                    NUMBER(8,2),
    CONSTRAINT rental_pk PRIMARY KEY (RentalId),
    CONSTRAINT rental_reservation_uq UNIQUE (ReservationId),
    CONSTRAINT rental_reservation_fk FOREIGN KEY (ReservationId)
        REFERENCES Reservation (ReservationId),
    CONSTRAINT rental_vehicle_fk FOREIGN KEY (VIN) REFERENCES Vehicle (VIN),
    CONSTRAINT rental_dates_chk CHECK (TrueDropoffDate IS NULL OR TrueDropoffDate >= TruePickupDate)
);

CREATE TABLE Transactions (
    TransactionId   NUMBER,
    RentalId        NUMBER NOT NULL,
    Trans_Date      DATE DEFAULT SYSDATE NOT NULL,
    Type            VARCHAR2(50) NOT NULL,
    Amount          NUMBER(10,2) NOT NULL,
    PaymentMethod   VARCHAR2(30) NOT NULL,
    CONSTRAINT transactions_pk PRIMARY KEY (TransactionId),
    CONSTRAINT transactions_amount_chk CHECK (Amount >= 0),
    CONSTRAINT transactions_rental_fk FOREIGN KEY (RentalId)
        REFERENCES Rental (RentalId) ON DELETE CASCADE
);

CREATE OR REPLACE VIEW CustomerSpend AS
SELECT
    c.CustomerId                        AS "Customer ID",
    c.FirstName || ' ' || c.LastName    AS "Customer Name",
    COUNT(DISTINCT r.RentalId)          AS "Rental Count",
    SUM(t.Amount)                       AS "Total Spent ($)"
FROM Customer c
JOIN Reservation res ON c.CustomerId = res.CustomerId
JOIN Rental r        ON res.ReservationId = r.ReservationId
JOIN Transactions t  ON r.RentalId = t.RentalId
GROUP BY c.CustomerId, c.FirstName, c.LastName;

CREATE OR REPLACE VIEW VehicleRecords AS
SELECT
    v.VIN                       AS "VIN",
    vm.Make || ' ' || v.Model   AS "Vehicle",
    b.BranchName                AS "Branch",
    l.City                      AS "City",
    mr.MaintenanceId            AS "Maintenance ID",
    mr.Maint_Date               AS "Maintenance Date",
    mr.Type                     AS "Service Type",
    mt.Cost                     AS "Service Cost"
FROM Vehicle v
JOIN Vehicle_Model vm     ON v.Model = vm.Model
JOIN Branch b             ON v.BranchId = b.BranchId
JOIN Location l           ON b.AreaCode = l.AreaCode
JOIN Maintenance_Record mr ON mr.VIN = v.VIN
JOIN Maintenance_Type mt  ON mr.Type = mt.Type;

CREATE OR REPLACE VIEW BranchDetails AS
SELECT
    b.BranchId                  AS "Branch ID",
    b.BranchName                AS "Branch Name",
    l.City                      AS "City",
    COUNT(DISTINCT v.VIN)       AS "Vehicle Count",
    COUNT(DISTINCT r.RentalId)  AS "Rental Count"
FROM Branch b
JOIN Location l          ON b.AreaCode = l.AreaCode
LEFT JOIN Vehicle v      ON v.BranchId = b.BranchId
LEFT JOIN Rental r       ON r.VIN = v.VIN
GROUP BY b.BranchId, b.BranchName, l.City;
