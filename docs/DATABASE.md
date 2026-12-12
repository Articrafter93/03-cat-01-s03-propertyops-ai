# PropertyOps AI - Data Model (Conceptual Design)
_16 entities · Complete operational model for rooms-for-rent management_

> **Status.** This is the **target conceptual data model** (proposed production data layer
> = **PostgreSQL**). The demo as built implements a **subset** of these entities
> as **static data** (`frontend/lib/types.ts` + `frontend/data/seed.json`), with no live
> database. The types listed below use descriptive naming (inherited from the original design); in
> a PostgreSQL implementation they would map to columns (`text`, `numeric`, `timestamptz`,
> `boolean`, FK relationships, etc.).

---

## 1. Properties
| Field | Type | Description |
| :--- | :--- | :--- |
| `Property_ID` | Formula | Auto-increment PK: PROP-XXX |
| `Name` | Single line text | Name of the building or dwelling |
| `Address` | Single line text | Full address |
| `City` | Single line text | City |
| `Total_Units` | Number | Total number of rooms/beds |
| `Status` | Single select | Active / Maintenance / Closed |
| `Manager_Email` | Email | Operations manager |
| `Created_At` | Date | Date added to the system |

---

## 2. Rooms
| Field | Type | Description |
| :--- | :--- | :--- |
| `Room_ID` | Formula | PK: ROOM-XXX |
| `Property_ID` | Link → Properties | FK to property |
| `Room_Number` | Single line text | Room number (101, 202…) |
| `Type` | Single select | Single / Double (`Doble`) / Suite |
| `Price` | Currency (EUR) | Base monthly rent |
| `Status` | Single select | Available / Occupied / Cleaning / Maintenance |
| `Floor` | Number | Floor of the building |
| `Area_m2` | Number | Floor area in m² |
| `Notes` | Long text | Internal notes |

---

## 3. Beds/Units
_For HMO properties where one room has multiple rentable beds_

| Field | Type | Description |
| :--- | :--- | :--- |
| `Bed_ID` | Formula | PK: BED-XXX |
| `Room_ID` | Link → Rooms | FK to room |
| `Bed_Number` | Single line text | A, B, C… within the room |
| `Status` | Single select | Available / Occupied / Maintenance |
| `Current_Tenant_ID` | Link → Tenants | Current tenant (if applicable) |
| `Price_Override` | Currency (EUR) | Own price (null = uses the Room price) |

---

## 4. Tenants
| Field | Type | Description |
| :--- | :--- | :--- |
| `Tenant_ID` | Formula | PK: TENANT-XXX |
| `Full_Name` | Single line text | Full name |
| `Email` | Email | Email address |
| `Phone` | Phone | WhatsApp number with international prefix |
| `ID_DNI` | Single line text | DNI/NIE/Passport |
| `Nationality` | Single line text | Nationality |
| `Room_ID` | Link → Rooms | Current room |
| `Status` | Single select | Lead / Active / Checkout / Archive |
| `Move_In_Date` | Date | Move-in date |
| `Drive_Folder_ID` | Single line text | Google Drive folder ID |

---

## 5. Leads / Applicants
_Standalone table; becomes a Tenant once approved_

| Field | Type | Description |
| :--- | :--- | :--- |
| `Lead_ID` | Formula | PK: LEAD-XXX |
| `Full_Name` | Single line text | Applicant's name |
| `Email` | Email | |
| `Phone` | Phone | |
| `Employment` | Single select | Employed / Self-Employed / Unemployed / Student |
| `Monthly_Income` | Currency | Declared monthly income |
| `Room_Interest_ID` | Link → Rooms | Room of interest |
| `Score` | Number | 0-100, calculated by the GAS lead_scoring script |
| `Status` | Single select | New / In-Review / Auto-Approved / Manual-Review / Rejected / Contract-Sent (`Contrato-Enviado`) |
| `References` | Number | Number of references provided |
| `Has_Guarantor` | Checkbox | Has a guarantor |
| `Raw_Data` | Long text | JSON of the original form |
| `Reviewed_By` | Single line text | Email of the manual reviewer |
| `Created_At` | Date | Application date |

---

## 6. Contracts
| Field | Type | Description |
| :--- | :--- | :--- |
| `Contract_ID` | Formula | PK: CONT-XXX |
| `Tenant_ID` | Link → Tenants | FK |
| `Room_ID` | Link → Rooms | FK |
| `Start_Date` | Date | Start date |
| `End_Date` | Date | Expiry date |
| `Monthly_Rent` | Currency (EUR) | Agreed monthly rent |
| `Deposit` | Currency (EUR) | Security deposit |
| `PDF_Link` | URL | Link to the signed PDF in Drive |
| `Signed_Date` | Date | Effective signing date |
| `Status` | Single select | Draft / Signed / Expired / Terminated |

---

## 7. Documents
| Field | Type | Description |
| :--- | :--- | :--- |
| `Document_ID` | Formula | PK: DOC-XXX |
| `Tenant_ID` | Link → Tenants | FK |
| `Type` | Single select | Contract / ID / Reference / Payslip / Insurance / Invoice |
| `Drive_URL` | URL | Google Drive link |
| `Filename` | Single line text | File name |
| `Signed_Date` | Date | Signing date (if applicable) |
| `Expiry_Date` | Date | Expiry date (for IDs, insurance) |
| `Status` | Single select | Valid / Expired / Pending |
| `Uploaded_At` | Date | Upload date |

---

## 8. Incidents
| Field | Type | Description |
| :--- | :--- | :--- |
| `Incident_ID` | Formula | PK: INC-XXX |
| `Room_ID` | Link → Rooms | FK |
| `Tenant_ID` | Link → Tenants | FK (may be null if reported by the property manager) |
| `Description` | Long text | Detailed description |
| `Priority` | Single select | Low / Medium / High / Emergency |
| `Status` | Single select | Open / In Progress / Resolved / Closed |
| `Technician_ID` | Link → Technicians | Assigned technician |
| `SLA_Hours` | Number | SLA hours according to priority |
| `Source` | Single select | WhatsApp / Form / QR / Admin |
| `Evidence` | Attachment | Attached photos or videos |
| `Created_At` | DateTime | |
| `Updated_At` | DateTime | |
| `Resolved_At` | DateTime | Resolution date/time |

---

## 9. Check-in / Checkout Records
| Field | Type | Description |
| :--- | :--- | :--- |
| `Checkin_ID` | Formula | PK: CHKN-XXX |
| `Tenant_ID` | Link → Tenants | FK |
| `Room_ID` | Link → Rooms | FK |
| `Type` | Single select | Check-in / Checkout |
| `Date` | Date | Effective date |
| `Notice_Date` | Date | Date the notice was given (for move-outs) |
| `Planned_Date` | Date | Planned move-out date |
| `Inspection_ID` | Link → Visual_Inspections | Associated inspection |
| `Charges_Total` | Currency (EUR) | Total charges for damages |
| `Deposit_Returned` | Currency (EUR) | Deposit returned to the tenant |
| `Status` | Single select | Scheduled / In-Progress / Complete |
| `Notes` | Long text | Property manager's notes |

---

## 10. Inventory Master
| Field | Type | Description |
| :--- | :--- | :--- |
| `Item_ID` | Formula | PK: ITEM-XXX |
| `Room_ID` | Link → Rooms | FK |
| `Item_Name` | Single line text | Item name |
| `Category` | Single select | Furniture / Electronics / Fixtures / Linens / Appliances |
| `Quantity` | Number | Quantity in inventory |
| `Condition` | Single select | Good / Worn / Damaged / Missing |
| `Last_Inspected` | Date | Last visual check |
| `Replacement_Cost` | Currency (EUR) | Estimated replacement cost |

---

## 11. Visual Inspections
| Field | Type | Description |
| :--- | :--- | :--- |
| `Inspection_ID` | Formula | PK: INSP-XXX |
| `Room_ID` | Link → Rooms | FK |
| `Tenant_ID` | Link → Tenants | FK |
| `Type` | Single select | Check-in / Check-out |
| `Date` | Date | Inspection date |
| `AI_Score` | Percent | Condition score (0-100) |
| `Findings` | Long text | JSON list of findings |
| `Billable_Items` | Long text | JSON of applicable charges |
| `Notes` | Long text | AI-generated narrative summary |
| `Photo_File_ID` | Single line text | File ID in Drive |

---

## 12. Payments / Charges
| Field | Type | Description |
| :--- | :--- | :--- |
| `Payment_ID` | Formula | PK: PAY-XXX |
| `Tenant_ID` | Link → Tenants | FK |
| `Amount` | Currency (EUR) | Amount |
| `Date` | Date | Date |
| `Type` | Single select | Rent / Deposit / Damage / Service / Refund |
| `Status` | Single select | Pending / Paid / Overdue / Cancelled |
| `Note` | Single line text | Reference or description of the charge |

---

## 13. Technicians / Providers
| Field | Type | Description |
| :--- | :--- | :--- |
| `Tech_ID` | Formula | PK: TEC-XXX |
| `Name` | Single line text | Name or company name |
| `Specialty` | Single select | Plumbing / Electrical / General / Cleaning / HVAC / Locksmith |
| `Phone` | Phone | Contact number (WhatsApp) |
| `Email` | Email | |
| `Active` | Checkbox | Available for assignment |
| `Rating` | Number | Average rating (1-5) |
| `Current_Incidents` | Count | Rollup of assigned open incidents |
| `Notes` | Long text | Internal notes |

---

## 14. Messages / Comms Logs
| Field | Type | Description |
| :--- | :--- | :--- |
| `Message_ID` | Formula | PK: MSG-XXX |
| `Channel` | Single select | WhatsApp / Email / SMS / Voice |
| `Direction` | Single select | Inbound / Outbound |
| `Tenant_ID` | Link → Tenants | FK (if applicable) |
| `Tech_ID` | Link → Technicians | FK (if applicable) |
| `Body` | Long text | Message text or transcript |
| `Template_Used` | Single line text | Name of the WA template used |
| `Timestamp` | DateTime | Date and time |
| `Status` | Single select | Sent / Delivered / Read / Failed |
| `Scenario_ID` | Single line text | ID of the Make scenario that generated it |
| `Correlation_Event` | Single line text | ID of the event that originated the message |

---

## 15. Daily / Weekly KPIs
| Field | Type | Description |
| :--- | :--- | :--- |
| `KPI_ID` | Formula | PK: KPI-XXX |
| `Date` | Date | Snapshot date |
| `Occupancy_Rate` | Percent | Occupancy rate (%) |
| `Monthly_Revenue` | Currency (EUR) | Revenue for the current month |
| `Open_Incidents` | Number | Open incidents |
| `Resolved_This_Month` | Number | Incidents resolved this month |
| `Avg_Lead_Score` | Number | Average lead score for the month |
| `Conversion_Rate` | Percent | Lead-to-contract conversion rate |
| `Avg_Days_To_Close` | Number | Average days from lead to contract |
| `SLA_Compliance_Rate` | Percent | % of incidents resolved within SLA |
| `Avg_Resolution_Hours` | Number | Average resolution hours |
| `Pending_Payments` | Number | Pending or overdue payments |
| `Outstanding_Balance` | Currency (EUR) | Total overdue balance |
| `Active_Checkouts` | Number | Move-outs currently in progress |

---

## 16. Audit Log
| Field | Type | Description |
| :--- | :--- | :--- |
| `Log_ID` | Formula | PK: LOG-XXX |
| `Timestamp` | DateTime | Exact date and time |
| `Actor` | Single line text | Script or user that performed the action |
| `Action` | Single select | Create / Update / Delete / Sent / Error |
| `Entity` | Single line text | Affected table |
| `Record_ID` | Single line text | ID of the modified record |
| `Payload` | Long text | JSON summary of the change or event |
| `Scenario_ID` | Single line text | ID of the Make scenario (if applicable) |

---

## Key relationships

```
Properties ──< Rooms ──< Beds
               Rooms ──< Tenants
               Rooms ──< Incidents
               Rooms ──< Inventory_Master
               Rooms ──< Visual_Inspections
               Tenants ──< Contracts
               Tenants ──< Documents
               Tenants ──< Payments
               Tenants ──< Checkin_Checkout
               Tenants ──< Messages_Comms
               Technicians ──< Incidents
               Visual_Inspections ──< Checkin_Checkout
```
