type Props = {
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

/**
 * 되돌릴 수 없는 작업 전에 한 번 더 묻는 경고 창.
 * 화면 전체를 어둡게 덮고 가운데에 띄운다. 바깥(어두운 부분)을 누르면 취소된다.
 */
function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }: Props) {
  return (
    <div className="dialog-backdrop" onClick={onCancel}>
      <div
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        aria-describedby="dialog-message"
        // 창 안쪽을 누른 것이 바깥 클릭(취소)으로 전달되지 않게 막는다
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="dialog-title">{title}</h2>
        <p id="dialog-message">{message}</p>

        <div className="dialog-actions">
          {/* 실수로 누르지 않도록 취소 버튼에 먼저 초점을 둔다 */}
          <button type="button" className="btn btn-large" onClick={onCancel} autoFocus>
            취소
          </button>
          <button type="button" className="btn btn-large btn-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
