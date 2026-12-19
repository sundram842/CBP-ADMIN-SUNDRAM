/* Steps shared by cancelling a batch and cancelling a single class. */
const { find, fail, nowIso, creditReward } = require('./core');

const reasonText = (body) => {
  const reason = find('reasons', body.cancelReasonId);
  return (
    (reason && reason.reason) ||
    body.cancelReason ||
    fail('error_cancel_reason_is_required')
  );
};

const cancelClass = (item, cancelledReason, user) =>
  Object.assign(item, {
    status: 'cancelled',
    cancelledReason,
    cancelledBy: `${user.firstName} ${user.lastName}`,
    cancelledAt: nowIso(),
  });

/** Credits each student in a `refundView` with their refund as points. */
const refundAsRewards = (refunds, activity) =>
  refunds.enrolledStudentResponse
    .filter((student) => student.refundAmount > 0)
    .forEach((s) => creditReward(s.id, s.refundAmount, activity));

module.exports = { reasonText, cancelClass, refundAsRewards };
