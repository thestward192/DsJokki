import { copy } from '../../data/copy'
import { useOsStore } from '../../store/useOsStore'
import { DialogBox } from './Dialog'
import { NightBackground } from './NightBackground'
import { ScreenFrame } from './ScreenFrame'
import { AppView } from './views/AppViews'
import { HomeView } from './views/HomeView'
import { PlayerView } from './views/PlayerView'

/** Pantalla inferior: JOKKI OS (DESIGN §6.4 y §6.6). */
export function BottomScreen() {
  const view = useOsStore((s) => s.view)
  const transition = useOsStore((s) => s.transition)
  const dialog = useOsStore((s) => s.dialog)
  const dialogDone = useOsStore((s) => s.dialogDone)
  const tapScreen = useOsStore((s) => s.tapScreen)

  return (
    <ScreenFrame label="Pantalla inferior: menú de JOKKI OS">
      <NightBackground />
      <div key={transition} className="os-page os-transition">
        {view === 'warning' ? (
          <button className="os-warning" onClick={tapScreen}>
            <strong className="os-warning__title">{copy.boot.warningTitle}</strong>
            <span className="os-warning__text">{copy.boot.warning}</span>
            <span className="os-warning__cta os-blink">{copy.boot.continue}</span>
          </button>
        ) : view === 'home' ? (
          <HomeView />
        ) : view === 'player' ? (
          <PlayerView />
        ) : (
          <AppView view={view} />
        )}
      </div>
      {dialog && (
        <DialogBox
          text={dialog.text}
          choices={dialog.choices}
          choice={dialog.choice}
          done={dialog.done}
          onDone={dialogDone}
          onTap={tapScreen}
          onChoose={(i) => {
            // Tocar una opción la elige; tocar la ya elegida confirma
            const s = useOsStore.getState()
            if (s.dialog?.choice === i) s.input('A')
            else if (s.dialog) useOsStore.setState({ dialog: { ...s.dialog, choice: i } })
          }}
        />
      )}
    </ScreenFrame>
  )
}
