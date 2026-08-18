export function getPrepperSegmentStatusKey(segment) {
	if (segment?.segmentState === 'removed') {
		return 'removed';
	}
	if (segment?.segmentState === 'superseded') {
		return 'superseded';
	}
	if (segment?.segmentState === 'unassigned') {
		return 'unassigned';
	}

	switch (segment?.status) {
		case 'validated':
		case 'user_corrected':
			return 'reviewed';
		case 'needs_attention':
			return 'needs_attention';
		case 'unreviewed':
		default:
			return 'unreviewed';
	}
}

export function isPrepperSegmentReviewed(segment) {
	return getPrepperSegmentStatusKey(segment) === 'reviewed';
}

export function isPrepperSegmentNeedsAttention(segment) {
	return getPrepperSegmentStatusKey(segment) === 'needs_attention';
}
