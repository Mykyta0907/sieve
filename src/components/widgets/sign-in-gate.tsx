import { t } from '../../i18n'
import { openSignIn } from '../../store/store'
import { Button } from '../ui/button'
import type { IconName } from '../ui/icon'
import { EmptyState } from '../ui/empty-state'
import { Panel } from '../ui/panel'

/** Placeholder for screens that only make sense with an account. */
export function SignInGate({ icon }: { icon: IconName }) {
  return (
    <Panel flush>
      <EmptyState
        icon={icon}
        title={t('auth.gate.title')}
        body={t('auth.gate.body')}
        action={
          <Button variant="primary" onClick={openSignIn}>
            {t('auth.signIn')}
          </Button>
        }
      />
    </Panel>
  )
}
