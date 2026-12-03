/**
 * What is shown once a researcher has deleted a sitting at the participant's
 * request (D-109). Said to the participant, plainly, because being told it is
 * done is the point; then a line for the researcher on whether the study's
 * own copy has gone yet, since an iPad with no connection can only queue that.
 */
export function WithdrawnScreen({ confirmed, onDone }: { confirmed: boolean; onDone: () => void }) {
  return (
    <div className="screen finish">
      <h1>Your answers have been deleted</h1>
      <p>That is completely fine. Nothing you answered today has been kept.</p>
      <p>If you change your mind, you can start the survey again another time.</p>
      <p className="withdrawn-note" role="status">
        {confirmed
          ? "For the researcher: deleted from this iPad and from the study's records."
          : "For the researcher: deleted from this iPad. The study's copy is deleted as soon as this iPad is next online with MySelf open."}
      </p>
      <button type="button" className="next big" onClick={() => onDone()}>
        Ready for the next person
      </button>
    </div>
  );
}
