DELETE FROM Transactions;
DELETE FROM Rental;
DELETE FROM Reservation;
DELETE FROM Maintenance_Record;
DELETE FROM Maintenance_Type;
DELETE FROM Vehicle_Feature;
DELETE FROM Vehicle;
DELETE FROM Vehicle_Model;
DELETE FROM Customer_Phone;
DELETE FROM Customer;
DELETE FROM Branch_Contact;
DELETE FROM Branch;
DELETE FROM Location;

INSERT INTO Location (AreaCode, City) VALUES ('M5B 2H1', 'Toronto');
INSERT INTO Location (AreaCode, City) VALUES ('L3R 8T4', 'Markham');
INSERT INTO Location (AreaCode, City) VALUES ('M1P 4P5', 'Toronto');
INSERT INTO Location (AreaCode, City) VALUES ('L5P 1B2', 'Mississauga');
INSERT INTO Location (AreaCode, City) VALUES ('M5J 2N8', 'Toronto');
INSERT INTO Location (AreaCode, City) VALUES ('L3R 0L7', 'Markham');
INSERT INTO Location (AreaCode, City) VALUES ('L5B 1H8', 'Mississauga');
INSERT INTO Location (AreaCode, City) VALUES ('M1M 3W4', 'Toronto');
INSERT INTO Location (AreaCode, City) VALUES ('L4L 4Y7', 'Vaughan');

INSERT INTO Branch (BranchId, BranchName, Street, AreaCode)
    VALUES (1, 'Downtown Core Branch', '200 Yonge St', 'M5B 2H1');
INSERT INTO Branch (BranchId, BranchName, Street, AreaCode)
    VALUES (2, 'Markham East Hub', '350 Steeles Ave E', 'L3R 8T4');
INSERT INTO Branch (BranchId, BranchName, Street, AreaCode)
    VALUES (3, 'Scarborough Centre', '300 Borough Dr', 'M1P 4P5');
INSERT INTO Branch (BranchId, BranchName, Street, AreaCode)
    VALUES (4, 'Mississauga Airport', '6301 Silver Dart Dr', 'L5P 1B2');

INSERT INTO Branch_Contact (BranchId, ContactNumber) VALUES (1, '416-555-0101');
INSERT INTO Branch_Contact (BranchId, ContactNumber) VALUES (1, '416-555-0102');
INSERT INTO Branch_Contact (BranchId, ContactNumber) VALUES (2, '905-555-0201');
INSERT INTO Branch_Contact (BranchId, ContactNumber) VALUES (3, '416-555-0301');
INSERT INTO Branch_Contact (BranchId, ContactNumber) VALUES (4, '905-555-0401');

INSERT INTO Customer (CustomerId, FirstName, LastName, Email, DriversLicenseNumber,
                      RegistrationDate, Street, AreaCode)
    VALUES (101, 'Alex', 'Mercer', 'alex.mercer@email.ca', 'M1234-56789-00101',
            DATE '2025-01-15', '12 Bay St', 'M5J 2N8');
INSERT INTO Customer (CustomerId, FirstName, LastName, Email, DriversLicenseNumber,
                      RegistrationDate, Street, AreaCode)
    VALUES (102, 'Sarah', 'Chen', 'sarah.chen@email.ca', 'C2345-67890-00102',
            DATE '2025-03-20', '88 Kennedy Rd', 'L3R 0L7');
INSERT INTO Customer (CustomerId, FirstName, LastName, Email, DriversLicenseNumber,
                      RegistrationDate, Street, AreaCode)
    VALUES (103, 'David', 'Kowalski', 'david.k@email.ca', 'K3456-78901-00103',
            DATE '2025-06-10', '45 Dundas St W', 'L5B 1H8');
INSERT INTO Customer (CustomerId, FirstName, LastName, Email, DriversLicenseNumber,
                      RegistrationDate, Street, AreaCode)
    VALUES (104, 'Elena', 'Rostova', 'elena.r@email.ca', 'R4567-89012-00104',
            DATE '2025-08-05', '190 Brimley Rd', 'M1M 3W4');
INSERT INTO Customer (CustomerId, FirstName, LastName, Email, DriversLicenseNumber,
                      RegistrationDate, Street, AreaCode)
    VALUES (105, 'Marcus', 'Vance', 'marcus.v@email.ca', 'V5678-90123-00105',
            DATE '2026-01-12', '70 Highway 7', 'L4L 4Y7');

INSERT INTO Customer_Phone (CustomerId, PhoneNumber) VALUES (101, '416-888-1001');
INSERT INTO Customer_Phone (CustomerId, PhoneNumber) VALUES (101, '647-888-1002');
INSERT INTO Customer_Phone (CustomerId, PhoneNumber) VALUES (102, '905-888-2001');
INSERT INTO Customer_Phone (CustomerId, PhoneNumber) VALUES (103, '905-888-3001');
INSERT INTO Customer_Phone (CustomerId, PhoneNumber) VALUES (104, '416-888-4001');

INSERT INTO Vehicle_Model (Model, Make) VALUES ('Civic', 'Honda');
INSERT INTO Vehicle_Model (Model, Make) VALUES ('Corolla', 'Toyota');
INSERT INTO Vehicle_Model (Model, Make) VALUES ('F-150', 'Ford');
INSERT INTO Vehicle_Model (Model, Make) VALUES ('Model 3', 'Tesla');
INSERT INTO Vehicle_Model (Model, Make) VALUES ('Mazda3', 'Mazda');
INSERT INTO Vehicle_Model (Model, Make) VALUES ('A4', 'Audi');

INSERT INTO Vehicle (VIN, Model, Year, Mileage, LicensePlate, Status, BranchId)
    VALUES ('1HGCM82633A004352', 'Civic', 2023, 24500.50, 'CFJD-401', 'Available', 1);
INSERT INTO Vehicle (VIN, Model, Year, Mileage, LicensePlate, Status, BranchId)
    VALUES ('2T1BURHE0JC019283', 'Corolla', 2022, 52100.00, 'CBTR-882', 'Rented', 1);
INSERT INTO Vehicle (VIN, Model, Year, Mileage, LicensePlate, Status, BranchId)
    VALUES ('1FTFW1E85JFA93847', 'F-150', 2021, 68400.75, 'AXZR-109', 'Maintenance', 2);
INSERT INTO Vehicle (VIN, Model, Year, Mileage, LicensePlate, Status, BranchId)
    VALUES ('5YJ3E1EA1KF392011', 'Model 3', 2024, 12300.00, 'GVEV-900', 'Available', 2);
INSERT INTO Vehicle (VIN, Model, Year, Mileage, LicensePlate, Status, BranchId)
    VALUES ('JM1BPACL7K1102938', 'Mazda3', 2023, 31200.25, 'DPLM-554', 'Available', 3);
INSERT INTO Vehicle (VIN, Model, Year, Mileage, LicensePlate, Status, BranchId)
    VALUES ('WAUZZZ8V5KA019284', 'A4', 2022, 46800.00, 'LUXY-777', 'Reserved', 4);

INSERT INTO Vehicle_Feature (VIN, Feature) VALUES ('1HGCM82633A004352', 'Apple CarPlay');
INSERT INTO Vehicle_Feature (VIN, Feature) VALUES ('1HGCM82633A004352', 'Backup Camera');
INSERT INTO Vehicle_Feature (VIN, Feature) VALUES ('2T1BURHE0JC019283', 'Backup Camera');
INSERT INTO Vehicle_Feature (VIN, Feature) VALUES ('1FTFW1E85JFA93847', 'Tow Package');
INSERT INTO Vehicle_Feature (VIN, Feature) VALUES ('5YJ3E1EA1KF392011', 'Autopilot');
INSERT INTO Vehicle_Feature (VIN, Feature) VALUES ('5YJ3E1EA1KF392011', 'Heated Seats');
INSERT INTO Vehicle_Feature (VIN, Feature) VALUES ('WAUZZZ8V5KA019284', 'Heated Seats');

INSERT INTO Maintenance_Type (Type, Cost) VALUES ('Oil Change', 89.99);
INSERT INTO Maintenance_Type (Type, Cost) VALUES ('Brake Replacement', 420.00);
INSERT INTO Maintenance_Type (Type, Cost) VALUES ('Transmission Repair', 850.00);
INSERT INTO Maintenance_Type (Type, Cost) VALUES ('Tire Rotation', 110.00);
INSERT INTO Maintenance_Type (Type, Cost) VALUES ('Battery Inspection', 160.00);

INSERT INTO Maintenance_Record (MaintenanceId, Maint_Date, Type, VIN)
    VALUES (501, DATE '2026-01-10', 'Oil Change', '1HGCM82633A004352');
INSERT INTO Maintenance_Record (MaintenanceId, Maint_Date, Type, VIN)
    VALUES (502, DATE '2026-02-14', 'Brake Replacement', '2T1BURHE0JC019283');
INSERT INTO Maintenance_Record (MaintenanceId, Maint_Date, Type, VIN)
    VALUES (503, DATE '2026-02-28', 'Oil Change', '2T1BURHE0JC019283');
INSERT INTO Maintenance_Record (MaintenanceId, Maint_Date, Type, VIN)
    VALUES (504, DATE '2026-03-05', 'Transmission Repair', '1FTFW1E85JFA93847');
INSERT INTO Maintenance_Record (MaintenanceId, Maint_Date, Type, VIN)
    VALUES (505, DATE '2026-03-12', 'Tire Rotation', '1FTFW1E85JFA93847');
INSERT INTO Maintenance_Record (MaintenanceId, Maint_Date, Type, VIN)
    VALUES (506, DATE '2026-03-18', 'Battery Inspection', 'WAUZZZ8V5KA019284');

INSERT INTO Reservation (ReservationId, PickupDate, DropoffDate, CustomerId)
    VALUES (1001, DATE '2026-02-01', DATE '2026-02-05', 101);
INSERT INTO Reservation (ReservationId, PickupDate, DropoffDate, CustomerId)
    VALUES (1002, DATE '2026-02-10', DATE '2026-02-15', 102);
INSERT INTO Reservation (ReservationId, PickupDate, DropoffDate, CustomerId)
    VALUES (1003, DATE '2026-03-01', DATE '2026-03-04', 101);
INSERT INTO Reservation (ReservationId, PickupDate, DropoffDate, CustomerId)
    VALUES (1004, DATE '2026-03-08', DATE '2026-03-12', 103);
INSERT INTO Reservation (ReservationId, PickupDate, DropoffDate, CustomerId)
    VALUES (1005, DATE '2026-03-15', DATE '2026-03-20', 104);
INSERT INTO Reservation (ReservationId, PickupDate, DropoffDate, CustomerId)
    VALUES (1006, DATE '2026-03-22', DATE '2026-03-25', 102);

INSERT INTO Rental (RentalId, ReservationId, VIN, TruePickupDate, TrueDropoffDate,
                    KilometersTravelledBefore, KilometersTravelledAfter, FuelUsed)
    VALUES (2001, 1001, '1HGCM82633A004352', DATE '2026-02-01', DATE '2026-02-05',
            24000.00, 24500.50, 38.50);
INSERT INTO Rental (RentalId, ReservationId, VIN, TruePickupDate, TrueDropoffDate,
                    KilometersTravelledBefore, KilometersTravelledAfter, FuelUsed)
    VALUES (2002, 1002, '5YJ3E1EA1KF392011', DATE '2026-02-10', DATE '2026-02-15',
            11500.00, 12300.00, 0.00);
INSERT INTO Rental (RentalId, ReservationId, VIN, TruePickupDate, TrueDropoffDate,
                    KilometersTravelledBefore, KilometersTravelledAfter, FuelUsed)
    VALUES (2003, 1003, '2T1BURHE0JC019283', DATE '2026-03-01', DATE '2026-03-04',
            51800.00, 52100.00, 24.00);
INSERT INTO Rental (RentalId, ReservationId, VIN, TruePickupDate, TrueDropoffDate,
                    KilometersTravelledBefore, KilometersTravelledAfter, FuelUsed)
    VALUES (2004, 1004, 'JM1BPACL7K1102938', DATE '2026-03-08', DATE '2026-03-12',
            30700.00, 31200.25, 35.20);
INSERT INTO Rental (RentalId, ReservationId, VIN, TruePickupDate, TrueDropoffDate,
                    KilometersTravelledBefore, KilometersTravelledAfter, FuelUsed)
    VALUES (2005, 1005, 'WAUZZZ8V5KA019284', DATE '2026-03-15', DATE '2026-03-20',
            46000.00, 46800.00, 55.00);
INSERT INTO Rental (RentalId, ReservationId, VIN, TruePickupDate, TrueDropoffDate,
                    KilometersTravelledBefore, KilometersTravelledAfter, FuelUsed)
    VALUES (2006, 1006, '1FTFW1E85JFA93847', DATE '2026-03-22', DATE '2026-03-25',
            68000.00, 68400.75, 62.30);

INSERT INTO Transactions (TransactionId, RentalId, Trans_Date, Type, Amount, PaymentMethod)
    VALUES (3001, 2001, DATE '2026-02-05', 'Rental Fee', 280.00, 'Credit Card');
INSERT INTO Transactions (TransactionId, RentalId, Trans_Date, Type, Amount, PaymentMethod)
    VALUES (3002, 2001, DATE '2026-02-05', 'Insurance', 60.00, 'Credit Card');
INSERT INTO Transactions (TransactionId, RentalId, Trans_Date, Type, Amount, PaymentMethod)
    VALUES (3003, 2002, DATE '2026-02-15', 'Rental Fee', 450.00, 'Debit Card');
INSERT INTO Transactions (TransactionId, RentalId, Trans_Date, Type, Amount, PaymentMethod)
    VALUES (3004, 2003, DATE '2026-03-04', 'Rental Fee', 220.00, 'Credit Card');
INSERT INTO Transactions (TransactionId, RentalId, Trans_Date, Type, Amount, PaymentMethod)
    VALUES (3005, 2004, DATE '2026-03-12', 'Rental Fee', 310.00, 'Credit Card');
INSERT INTO Transactions (TransactionId, RentalId, Trans_Date, Type, Amount, PaymentMethod)
    VALUES (3006, 2005, DATE '2026-03-20', 'Rental Fee', 520.00, 'Credit Card');
INSERT INTO Transactions (TransactionId, RentalId, Trans_Date, Type, Amount, PaymentMethod)
    VALUES (3007, 2005, DATE '2026-03-20', 'Late Fee', 75.00, 'Cash');
INSERT INTO Transactions (TransactionId, RentalId, Trans_Date, Type, Amount, PaymentMethod)
    VALUES (3008, 2006, DATE '2026-03-25', 'Rental Fee', 390.00, 'Debit Card');
