export interface ProfileCompletionResult {
  percentage: number;
  missingFields: string[];
  completedFields: string[];
}

export const REQUIRED_FIELDS = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'age', label: 'Age' },
  { key: 'gender', label: 'Gender' },
  { key: 'blood_group', label: 'Blood Group' },
  { key: 'weight', label: 'Weight' },
  { key: 'height', label: 'Height' },
  { key: 'allergies', label: 'Allergies' },
  { key: 'medical_conditions', label: 'Medical Conditions' },
  { key: 'emergency_contact_name', label: 'Emergency Contact Name' },
  { key: 'emergency_contact_phone', label: 'Emergency Contact Phone' }
];

export const calculateProfileCompletion = (user: any): ProfileCompletionResult => {
  if (!user) {
    return { percentage: 0, missingFields: REQUIRED_FIELDS.map(f => f.label), completedFields: [] };
  }

  let completedCount = 0;
  const missingFields: string[] = [];
  const completedFields: string[] = [];

  REQUIRED_FIELDS.forEach(field => {
    const value = user[field.key];
    // Check if value is not null, undefined, or empty string
    // For numbers, 0 is valid (though unlikely for weight/height, but possible for age? No, age 0 is weird but technically a value. Let's assume non-null/undefined is enough for numbers)
    const isValid = value !== null && value !== undefined && value !== '';
    
    if (isValid) {
      completedCount++;
      completedFields.push(field.label);
    } else {
      missingFields.push(field.label);
    }
  });

  const percentage = Math.round((completedCount / REQUIRED_FIELDS.length) * 100);

  return {
    percentage,
    missingFields,
    completedFields
  };
};
