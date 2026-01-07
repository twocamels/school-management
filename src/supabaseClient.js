import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://xzkprnyvwudffmfjgkuh.supabase.co'
const supabaseKey ='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh6a3Bybnl2d3VkZmZtZmpna3VoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc3OTQxNTIsImV4cCI6MjA4MzM3MDE1Mn0.Nly6KCmktdEWq1mAawahQqZLCQQnXWFaoiYu-hpjOp8'

export const supabase = createClient(supabaseUrl, supabaseKey)