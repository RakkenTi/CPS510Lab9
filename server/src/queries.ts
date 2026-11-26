export interface ReportQuery {
  id: string;
  title: string;
  description: string;
  sql: string;
}

export const QUERIES: ReportQuery[] = [
  {
    id: 'q1',
    title: 'Q1 - Customers with a phone and a payment over $300',
    description: 'Customers who have a phone number on file and a payment above $300.',
    sql: `SELECT
    c.CustomerId                      AS "ID",
    c.FirstName || ' ' || c.LastName  AS "Customer Name",
    l.City                            AS "City",
    c.Email                           AS "Email"
FROM Customer c
JOIN Location l ON c.AreaCode = l.AreaCode
WHERE EXISTS (
    SELECT 1
    FROM Customer_Phone cp
    WHERE cp.CustomerId = c.CustomerId
)
AND EXISTS (
    SELECT 1
    FROM Reservation res
    JOIN Rental r       ON res.ReservationId = r.ReservationId
    JOIN Transactions t ON r.RentalId = t.RentalId
    WHERE res.CustomerId = c.CustomerId
      AND t.Amount > 300
)
ORDER BY c.CustomerId`,
  },
  {
    id: 'q2',
    title: 'Q2 - Vehicles with no maintenance history',
    description: 'Fleet vehicles that never had a service record.',
    sql: `SELECT
    v.VIN     AS "VIN",
    vm.Make   AS "Make",
    v.Model   AS "Model",
    v.Year    AS "Year",
    v.Status  AS "Current Status"
FROM Vehicle v
JOIN Vehicle_Model vm ON v.Model = vm.Model
WHERE v.VIN IN (
    SELECT VIN FROM Vehicle
    MINUS
    SELECT VIN FROM Maintenance_Record
)
ORDER BY v.Year DESC`,
  },
  {
    id: 'q3',
    title: 'Q3 - Vehicles to watch',
    description: 'Vehicles over 45,000 km, or with a service that cost more than $150.',
    sql: `SELECT
    v.VIN                        AS "VIN",
    vm.Make || ' ' || v.Model    AS "Vehicle",
    'High Mileage (>45k km)'     AS "Watchlist Reason"
FROM Vehicle v
JOIN Vehicle_Model vm ON v.Model = vm.Model
WHERE v.Mileage > 45000
UNION
SELECT
    v.VIN,
    vm.Make || ' ' || v.Model,
    'Expensive Maintenance (>$150)'
FROM Vehicle v
JOIN Vehicle_Model vm     ON v.Model = vm.Model
JOIN Maintenance_Record mr ON mr.VIN = v.VIN
JOIN Maintenance_Type mt   ON mr.Type = mt.Type
WHERE mt.Cost > 150
ORDER BY "VIN", "Watchlist Reason"`,
  },
  {
    id: 'q4',
    title: 'Q4 - Revenue per branch',
    description:
      'Transaction count, total, average, minimum, maximum and standard deviation per branch.',
    sql: `SELECT
    b.BranchId                AS "ID",
    b.BranchName              AS "Branch Name",
    COUNT(t.TransactionId)    AS "Tx Count",
    SUM(t.Amount)             AS "Total Rev ($)",
    ROUND(AVG(t.Amount), 2)   AS "Avg Tx ($)",
    MIN(t.Amount)             AS "Min Tx ($)",
    MAX(t.Amount)             AS "Max Tx ($)",
    ROUND(STDDEV(t.Amount), 2) AS "StdDev ($)"
FROM Branch b
JOIN Vehicle v      ON b.BranchId = v.BranchId
JOIN Rental r       ON v.VIN = r.VIN
JOIN Transactions t ON r.RentalId = t.RentalId
GROUP BY b.BranchId, b.BranchName
HAVING COUNT(t.TransactionId) >= 2
   AND AVG(t.Amount) > 150
ORDER BY SUM(t.Amount) DESC`,
  },
  {
    id: 'q5',
    title: 'Q5 - Maintenance cost per vehicle',
    description: 'Services and cost for vehicles that have been rented.',
    sql: `SELECT
    v.VIN                     AS "VIN",
    vm.Make || ' ' || v.Model AS "Vehicle",
    COUNT(mr.MaintenanceId)   AS "Service Count",
    SUM(mt.Cost)              AS "Total Maint ($)",
    ROUND(AVG(mt.Cost), 2)    AS "Avg Maint ($)",
    MAX(mt.Cost)              AS "Max Service ($)"
FROM Vehicle v
JOIN Vehicle_Model vm     ON v.Model = vm.Model
JOIN Maintenance_Record mr ON mr.VIN = v.VIN
JOIN Maintenance_Type mt   ON mr.Type = mt.Type
WHERE EXISTS (
    SELECT 1
    FROM Rental r
    WHERE r.VIN = v.VIN
)
GROUP BY v.VIN, vm.Make, v.Model
HAVING COUNT(mr.MaintenanceId) >= 1
   AND AVG(mt.Cost) > 90
ORDER BY SUM(mt.Cost) DESC`,
  },
  {
    id: 'q6',
    title: 'Q6 - Customers who spend the most',
    description: 'Customers whose total spend is above the average payment.',
    sql: `SELECT
    c.CustomerId                      AS "ID",
    c.FirstName || ' ' || c.LastName  AS "Customer Name",
    COUNT(t.TransactionId)            AS "Payments",
    SUM(t.Amount)                     AS "Total Spent ($)",
    ROUND(AVG(t.Amount), 2)           AS "Avg Payment ($)"
FROM Customer c
JOIN Reservation res ON c.CustomerId = res.CustomerId
JOIN Rental r        ON res.ReservationId = r.ReservationId
JOIN Transactions t  ON r.RentalId = t.RentalId
WHERE c.CustomerId IN (
    SELECT CustomerId FROM Customer
    MINUS
    SELECT CustomerId FROM Customer
    WHERE CustomerId NOT IN (SELECT CustomerId FROM Reservation)
)
GROUP BY c.CustomerId, c.FirstName, c.LastName
HAVING SUM(t.Amount) > (SELECT AVG(Amount) FROM Transactions)
ORDER BY SUM(t.Amount) DESC`,
  },
];

export function findQuery(id: string): ReportQuery | undefined {
  return QUERIES.find((query) => query.id === String(id).toLowerCase());
}
