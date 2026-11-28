import { z } from 'zod'
import { MAP_CATEGORIES } from '@/types/domain'
import { NODE_KINDS } from '@/types/graph'

export const topicFormSchema = z.object({
  title: z.string().trim().min(2, 'Konu adı en az 2 karakter olmalı.').max(80, 'Konu adı en fazla 80 karakter olabilir.'),
  description: z.string().trim().max(500, 'Açıklama en fazla 500 karakter olabilir.'),
  category: z.enum(MAP_CATEGORIES),
  kind: z.enum(NODE_KINDS),
})

export type TopicFormValues = z.infer<typeof topicFormSchema>
