export type ColumnType = 'string' | 'number' | 'date';

export interface Column {
  name: string;
  type: ColumnType;
  required?: boolean;
  autoId?: boolean;
  maxLength?: number;
  integer?: boolean;
  unique?: boolean;
  options?: string[];
  hint?: string;
}

export interface Relation {
  name: string;
  label: string;
  description: string;
  readOnly?: boolean;
  pk: string[];
  columns: Column[];
}

export const TABLES: Relation[] = [
  {
    name: 'Location',
    label: 'Locations',
    description: 'Postal area codes and cities.',
    pk: ['AreaCode'],
    columns: [
      { name: 'AreaCode', type: 'string', required: true, maxLength: 20 },
      { name: 'City', type: 'string', required: true, maxLength: 50 },
    ],
  },
  {
    name: 'Branch',
    label: 'Branches',
    description: 'Rental offices.',
    pk: ['BranchId'],
    columns: [
      { name: 'BranchId', type: 'number', required: true, autoId: true },
      { name: 'BranchName', type: 'string', required: true, maxLength: 100 },
      { name: 'Street', type: 'string', required: true, maxLength: 100 },
      { name: 'AreaCode', type: 'string', required: true, maxLength: 20, hint: 'References Location.AreaCode' },
    ],
  },
  {
    name: 'Branch_Contact',
    label: 'Branch Contacts',
    description: 'Branch phone numbers.',
    pk: ['BranchId', 'ContactNumber'],
    columns: [
      { name: 'BranchId', type: 'number', required: true, hint: 'References Branch.BranchId' },
      { name: 'ContactNumber', type: 'string', required: true, maxLength: 20 },
    ],
  },
  {
    name: 'Customer',
    label: 'Customers',
    description: 'Registered renters.',
    pk: ['CustomerId'],
    columns: [
      { name: 'CustomerId', type: 'number', required: true, autoId: true },
      { name: 'FirstName', type: 'string', required: true, maxLength: 50 },
      { name: 'LastName', type: 'string', required: true, maxLength: 50 },
      { name: 'Email', type: 'string', required: true, maxLength: 100, unique: true },
      {
        name: 'DriversLicenseNumber',
        type: 'string',
        required: true,
        maxLength: 30,
        unique: true,
        hint: 'Unique alternate key',
      },
      { name: 'RegistrationDate', type: 'date', required: true },
      { name: 'Street', type: 'string', required: true, maxLength: 100 },
      { name: 'AreaCode', type: 'string', required: true, maxLength: 20, hint: 'References Location.AreaCode' },
    ],
  },
  {
    name: 'Customer_Phone',
    label: 'Customer Phones',
    description: 'Customer phone numbers.',
    pk: ['CustomerId', 'PhoneNumber'],
    columns: [
      { name: 'CustomerId', type: 'number', required: true, hint: 'References Customer.CustomerId' },
      { name: 'PhoneNumber', type: 'string', required: true, maxLength: 20 },
    ],
  },
  {
    name: 'Vehicle_Model',
    label: 'Vehicle Models',
    description: 'Vehicle models and makes.',
    pk: ['Model'],
    columns: [
      { name: 'Model', type: 'string', required: true, maxLength: 50 },
      { name: 'Make', type: 'string', required: true, maxLength: 50 },
    ],
  },
  {
    name: 'Vehicle',
    label: 'Vehicles',
    description: 'The fleet.',
    pk: ['VIN'],
    columns: [
      { name: 'VIN', type: 'string', required: true, maxLength: 17 },
      { name: 'Model', type: 'string', required: true, maxLength: 50, hint: 'References Vehicle_Model.Model' },
      { name: 'Year', type: 'number', required: true, integer: true },
      { name: 'Mileage', type: 'number', required: true },
      { name: 'LicensePlate', type: 'string', required: true, maxLength: 20, unique: true },
      {
        name: 'Status',
        type: 'string',
        required: true,
        maxLength: 20,
        options: ['Available', 'Rented', 'Maintenance', 'Reserved'],
      },
      { name: 'BranchId', type: 'number', required: true, hint: 'References Branch.BranchId' },
    ],
  },
  {
    name: 'Vehicle_Feature',
    label: 'Vehicle Features',
    description: 'Optional equipment per vehicle.',
    pk: ['VIN', 'Feature'],
    columns: [
      { name: 'VIN', type: 'string', required: true, maxLength: 17, hint: 'References Vehicle.VIN' },
      { name: 'Feature', type: 'string', required: true, maxLength: 100 },
    ],
  },
  {
    name: 'Maintenance_Type',
    label: 'Maintenance Types',
    description: 'Service types and their costs.',
    pk: ['Type'],
    columns: [
      { name: 'Type', type: 'string', required: true, maxLength: 50 },
      { name: 'Cost', type: 'number', required: true },
    ],
  },
  {
    name: 'Maintenance_Record',
    label: 'Maintenance Records',
    description: 'Service visits.',
    pk: ['MaintenanceId'],
    columns: [
      { name: 'MaintenanceId', type: 'number', required: true, autoId: true },
      { name: 'Maint_Date', type: 'date', required: true },
      { name: 'Type', type: 'string', required: true, maxLength: 50, hint: 'References Maintenance_Type.Type' },
      { name: 'VIN', type: 'string', required: true, maxLength: 17, hint: 'References Vehicle.VIN' },
    ],
  },
  {
    name: 'Reservation',
    label: 'Reservations',
    description: 'Bookings.',
    pk: ['ReservationId'],
    columns: [
      { name: 'ReservationId', type: 'number', required: true, autoId: true },
      { name: 'PickupDate', type: 'date', required: true },
      { name: 'DropoffDate', type: 'date', required: true },
      { name: 'CustomerId', type: 'number', required: true, hint: 'References Customer.CustomerId' },
    ],
  },
  {
    name: 'Rental',
    label: 'Rentals',
    description: 'Vehicle pickups and dropoffs.',
    pk: ['RentalId'],
    columns: [
      { name: 'RentalId', type: 'number', required: true, autoId: true },
      { name: 'ReservationId', type: 'number', required: true, unique: true, hint: 'References Reservation.ReservationId' },
      { name: 'VIN', type: 'string', required: true, maxLength: 17, hint: 'References Vehicle.VIN' },
      { name: 'TruePickupDate', type: 'date', required: true },
      { name: 'TrueDropoffDate', type: 'date' },
      { name: 'KilometersTravelledBefore', type: 'number', required: true },
      { name: 'KilometersTravelledAfter', type: 'number' },
      { name: 'FuelUsed', type: 'number' },
    ],
  },
  {
    name: 'Transactions',
    label: 'Transactions',
    description: 'Payments charged against a rental.',
    pk: ['TransactionId'],
    columns: [
      { name: 'TransactionId', type: 'number', required: true, autoId: true },
      { name: 'RentalId', type: 'number', required: true, hint: 'References Rental.RentalId' },
      { name: 'Trans_Date', type: 'date', required: true },
      { name: 'Type', type: 'string', required: true, maxLength: 50 },
      { name: 'Amount', type: 'number', required: true },
      { name: 'PaymentMethod', type: 'string', required: true, maxLength: 30 },
    ],
  },
];

export const VIEWS: Relation[] = [
  {
    name: 'CustomerSpend',
    label: 'Customer Spend',
    description: 'Rental count and total spend per customer.',
    readOnly: true,
    pk: [],
    columns: [
      { name: 'Customer ID', type: 'number' },
      { name: 'Customer Name', type: 'string' },
      { name: 'Rental Count', type: 'number' },
      { name: 'Total Spent ($)', type: 'number' },
    ],
  },
  {
    name: 'VehicleRecords',
    label: 'Vehicle Records',
    description: 'Fleet with branch, city and maintenance.',
    readOnly: true,
    pk: [],
    columns: [
      { name: 'VIN', type: 'string' },
      { name: 'Vehicle', type: 'string' },
      { name: 'Branch', type: 'string' },
      { name: 'City', type: 'string' },
      { name: 'Maintenance ID', type: 'number' },
      { name: 'Maintenance Date', type: 'date' },
      { name: 'Service Type', type: 'string' },
      { name: 'Service Cost', type: 'number' },
    ],
  },
  {
    name: 'BranchDetails',
    label: 'Branch Details',
    description: 'Vehicle and rental counts per branch.',
    readOnly: true,
    pk: [],
    columns: [
      { name: 'Branch ID', type: 'number' },
      { name: 'Branch Name', type: 'string' },
      { name: 'City', type: 'string' },
      { name: 'Vehicle Count', type: 'number' },
      { name: 'Rental Count', type: 'number' },
    ],
  },
];

export const RELATIONS: Relation[] = [...TABLES, ...VIEWS];

export function findRelation(name: string): Relation | undefined {
  return RELATIONS.find((relation) => relation.name.toLowerCase() === String(name).toLowerCase());
}

export function metaPayload(): { tables: Relation[]; views: Relation[] } {
  return { tables: TABLES, views: VIEWS };
}
