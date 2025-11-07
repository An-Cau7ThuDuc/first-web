import { API_BASE_URL, USERS_ENDPOINT } from "./apiConfig";

// Test Order interface
export interface TestOrder {
  run_id: string;
  testOrderId: string;
  userId: string;
  testType: string;
  status: "Pending" | "In Progress" | "Completed" | "Reviewed";
  priority: "Routine" | "Urgent" | "Stat";
  createdAt: string;
  createdByUserId: number;
  isDeleted: boolean;
  updatedAt: string;
  note: string;
  orderedAt: string;
  Tester: string;
}

// API Response type
export interface TestOrdersResponse {
  data: TestOrder[];
  success: boolean;
  message?: string;
}

// User interface for API response
export interface User {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  role: string;
  age: number;
  address: string;
  status: string;
  lastLogin: string;
  createdAt: string;
  updatedAt: string;
  password: string;
}

// Test Order with populated user data
export interface TestOrderWithUser {
  run_id: string;
  orderNumber: string;
  patient: string;
  doctor: string;
  testType: string;
  priority: "Routine" | "Urgent" | "Stat";
  status: "Pending" | "In Progress" | "Completed" | "Reviewed";
  ordered: string;
}

// Response type for getListTestOrder
export interface TestOrderListResponse {
  data: TestOrderWithUser[];
  success: boolean;
  message?: string;
}

/**
 * Fetch user by ID from the API
 * @param userId - User ID to fetch
 * @returns Promise containing user data
 */
export const getUserById = async (userId: string): Promise<User | null> => {
  try {
    const response = await fetch(`${USERS_ENDPOINT}/${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // Add authorization header if needed
        // 'Authorization': `Bearer ${token}`
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const user: User = await response.json();
    return user;
  } catch (error) {
    console.error(`Error fetching user ${userId}:`, error);
    return null;
  }
};

/**
 * Fetch all test orders from the API
 * @returns Promise containing array of test orders
 */
export const getTestOrders = async (): Promise<TestOrdersResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/test_orders`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        // Add authorization header if needed
        // 'Authorization': `Bearer ${token}`
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const testOrders: TestOrder[] = await response.json();
    
    return {
      data: testOrders,
      success: true,
    };
  } catch (error) {
    console.error('Error fetching test orders:', error);
    return {
      data: [],
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
};

/**
 * Fetch test orders with user data populated
 * @returns Promise containing array of test orders with user names
 */
export const getListTestOrder = async (): Promise<TestOrderListResponse> => {
  try {
    // Get test orders from API
    const testOrdersResponse = await getTestOrders();
    
    if (!testOrdersResponse.success) {
      return {
        data: [],
        success: false,
        message: testOrdersResponse.message,
      };
    }

    // Fetch user data for each test order
    const testOrdersWithUsers = await Promise.all(
      testOrdersResponse.data.map(async (order) => {
        // Get user data by userId
        const user = await getUserById(order.userId);
        
        // Get doctor data by createdByUserId (assuming doctor is the creator)
        const doctor = await getUserById(order.createdByUserId.toString());
        
        // Format date
        const orderedDate = new Date(order.orderedAt).toLocaleDateString('en-US');
        
        return {
          run_id: order.run_id,
          orderNumber: order.testOrderId,
          patient: user?.name || 'Unknown Patient',
          doctor: doctor?.name || 'Unknown Doctor',
          testType: order.testType,
          priority: order.priority,
          status: order.status,
          ordered: orderedDate,
        } as TestOrderWithUser;
      })
    );

    return {
      data: testOrdersWithUsers,
      success: true,
    };
  } catch (error) {
    console.error('Error fetching test orders with user data:', error);
    return {
      data: [],
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
};

// Test Order detail with populated user data
export interface TestOrderDetail {
  run_id: string;
  testOrderId: string;
  testType: string;
  status: string;
  priority: string;
  note: string;
  ordered: string;
  createdAt: string;
  updatedAt: string;
  // Patient info
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientAddress: string;
  patientAge: string;
  patientGender: string;
  patientDateOfBirth: string;
  // Doctor/Tester info
  doctorName: string;
  testerName: string;
  runDay: string;
  testResult: string;
}

// Response type for getTestOrderDetailById
export interface TestOrderDetailResponse {
  data: TestOrderDetail | null;
  success: boolean;
  message?: string;
}

/**
 * Fetch single test order detail by ID
 * @param testOrderId - Test Order ID to fetch
 * @returns Promise containing test order detail with user data
 */
export const getTestOrderDetailById = async (testOrderId: string): Promise<TestOrderDetailResponse> => {
  try {
    // Get single test order from API
    const response = await fetch(`${API_BASE_URL}/test_orders/${testOrderId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const testOrder: TestOrder = await response.json();
    
    // Get user data by userId (patient)
    const patient = await getUserById(testOrder.userId);
    
    // Get doctor data by createdByUserId
    const doctor = await getUserById(testOrder.createdByUserId.toString());

    // Format dates
    const orderedDate = new Date(testOrder.orderedAt).toLocaleDateString('en-US');
    const createdDate = new Date(testOrder.createdAt).toLocaleDateString('en-US');
    const updatedDate = new Date(testOrder.updatedAt).toLocaleDateString('en-US');

    const testOrderDetail: TestOrderDetail = {
      run_id: testOrder.run_id,
      testOrderId: testOrder.testOrderId,
      testType: testOrder.testType,
      status: testOrder.status,
      priority: testOrder.priority,
      note: testOrder.note,
      ordered: orderedDate,
      createdAt: createdDate,
      updatedAt: updatedDate,
      // Patient info từ getUserById API
      patientName: patient?.name || '-----',
      patientEmail: patient?.email || '-----',
      patientPhone: patient?.phone || '-----',
      patientAddress: patient?.address || '-----',
      patientAge: patient?.age ? patient.age.toString() : '-----',
      patientGender: patient?.gender || '-----',
      patientDateOfBirth: patient?.createdAt ? new Date(patient.createdAt).toLocaleDateString('en-US') : '-----',
      // Tester info từ test order
      doctorName: doctor?.name || '-----',
      testerName: testOrder.Tester || '-----',
      runDay: orderedDate, // Sử dụng ordered date làm run day
      testResult: '-----', // Không có trong API
    };

    return {
      data: testOrderDetail,
      success: true,
    };
  } catch (error) {
    console.error(`Error fetching test order ${testOrderId}:`, error);
    return {
      data: null,
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
};