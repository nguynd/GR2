-- Create junction table for many-to-many relationship between students and classes
CREATE TABLE IF NOT EXISTS class_enrollments (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    class_id INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_enrollment UNIQUE(student_id, class_id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_enrollments_student ON class_enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_class ON class_enrollments(class_id);

-- Migrate existing data from students.class_id to class_enrollments
INSERT INTO class_enrollments (student_id, class_id)
SELECT student_id, class_id
FROM students
WHERE class_id IS NOT NULL
ON CONFLICT (student_id, class_id) DO NOTHING;

-- Note: We keep the class_id column in students table for backward compatibility
-- It can be removed later after verifying the system works correctly
