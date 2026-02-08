/**
 * Data needed to create a new customer in ESS
 */
export interface ESSCustomerData {
  name: string;
  email: string;
  phone: string;
}

/**
 * Result of a customer creation attempt
 */
export interface ESSCustomerResult {
  success: boolean;
  customerId: string | null;
  message: string;
}
