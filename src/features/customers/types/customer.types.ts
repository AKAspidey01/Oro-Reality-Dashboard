/** A buyer who has purchased (or is purchasing) a property. Purchases come from Sales. */
export interface Customer {
  id: string;
  /** e.g. CUS-00004 */
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  alternatePhone: string | null;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  /** Internal notes; never shared with the customer. */
  notes: string;
  /** The lead this customer converted from, if any. */
  leadId: string | null;
  createdAt: string;
  updatedAt: string;
}
