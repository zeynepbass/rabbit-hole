import { DEMO_CREDENTIALS } from '@/data/seed'
import { authService } from '../auth.service'
import { resetForTests } from '../db'

export async function signInDemo() {
  resetForTests()
  return authService.login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password)
}
