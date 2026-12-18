pub(super) fn collect_tag_segments(text: &str) -> Vec<(usize, usize)> {
    let mut segments = Vec::new();
    let mut index = 0;
    while index < text.len() {
        let Some(ch) = text[index..].chars().next() else {
            break;
        };
        if ch == '#' || ch == '＃' {
            let start = index;
            let mut end = index + ch.len_utf8();
            for next in text[end..].chars() {
                if next == '_' || next.is_alphanumeric() {
                    end += next.len_utf8();
                } else {
                    break;
                }
            }
            if end > start + ch.len_utf8() {
                segments.push((start, end));
                index = end;
                continue;
            }
        }
        index += ch.len_utf8();
    }
    segments
}

#[derive(Clone, Copy)]
pub(super) enum SegmentKind {
    Slash,
    FileName,
    Domain,
}

#[derive(Clone, Copy)]
pub(super) struct Segment {
    pub(super) start: usize,
    pub(super) end: usize,
    pub(super) kind: SegmentKind,
}

#[derive(Clone, Copy)]
pub(super) struct ParsedUrl {
    pub(super) scheme_end: usize,
    pub(super) domain_start: usize,
    pub(super) domain_end: usize,
    pub(super) span_end: usize,
}

pub(super) fn collect_segments(text: &str) -> Vec<Segment> {
    let Some(parsed) = parse_outer_span(text) else {
        return Vec::new();
    };

    let mut segments = Vec::new();

    if parsed.scheme_end > 0 {
        segments.push(Segment {
            start: 0,
            end: parsed.scheme_end,
            kind: SegmentKind::Slash,
        });
    }

    segments.push(Segment {
        start: parsed.scheme_end,
        end: parsed.domain_start,
        kind: SegmentKind::Slash,
    });

    segments.push(Segment {
        start: parsed.domain_start,
        end: parsed.domain_end,
        kind: SegmentKind::Domain,
    });

    let mut index = parsed.domain_end;
    while index < parsed.span_end {
        let next = next_char_boundary(text, index);
        let ch = &text[index..next];

        if matches!(ch, "/" | "?" | "=" | "&") {
            segments.push(Segment {
                start: index,
                end: next,
                kind: SegmentKind::Slash,
            });

            if ch == "/" {
                if let Some(file_end) = match_file_name_end(text, next, parsed.span_end) {
                    segments.push(Segment {
                        start: next,
                        end: file_end,
                        kind: SegmentKind::FileName,
                    });
                    index = file_end;
                    continue;
                }
            }
        }

        index = next;
    }

    segments
}

pub(super) fn parse_outer_span(text: &str) -> Option<ParsedUrl> {
    let scheme_end = scan_scheme(text)?;
    let domain_start = scheme_end.checked_add(3)?;
    if !text[scheme_end..].starts_with("://") {
        return None;
    }

    let domain_end = scan_domain(text, domain_start)?;
    let span_end = scan_outer_span_end(text, domain_end);

    Some(ParsedUrl {
        scheme_end,
        domain_start,
        domain_end,
        span_end,
    })
}

fn scan_scheme(text: &str) -> Option<usize> {
    let mut end = 0;
    for (idx, ch) in text.char_indices() {
        if ch.is_ascii_alphanumeric() || ch == '_' {
            end = idx + ch.len_utf8();
        } else {
            break;
        }
    }

    if end > 0 && text[end..].starts_with("://") {
        Some(end)
    } else {
        None
    }
}

fn scan_domain(text: &str, start: usize) -> Option<usize> {
    let mut index = start;
    let mut label_count = 0;

    loop {
        let label_end = scan_host_label(text, index)?;
        label_count += 1;
        index = label_end;

        if text.get(index..index + 1) == Some(".") {
            index += 1;
            continue;
        }

        break;
    }

    if label_count >= 2 { Some(index) } else { None }
}

fn scan_host_label(text: &str, start: usize) -> Option<usize> {
    let mut end = start;
    for (offset, ch) in text[start..].char_indices() {
        if ch.is_ascii_alphanumeric() || ch == '_' || ch == '-' {
            end = start + offset + ch.len_utf8();
        } else {
            break;
        }
    }

    if end > start { Some(end) } else { None }
}

fn scan_outer_span_end(text: &str, start: usize) -> usize {
    let mut end = start;
    for (offset, ch) in text[start..].char_indices() {
        if !is_outer_span_char(ch) {
            break;
        }
        end = start + offset + ch.len_utf8();
    }
    end
}

fn is_outer_span_char(ch: char) -> bool {
    ch.is_ascii_alphanumeric()
        || matches!(
            ch,
            '_' | '.' | ',' | '@' | '?' | '^' | '=' | '%' | '&' | ':' | '/' | '~' | '+' | '#' | '-'
        )
}

fn match_file_name_end(text: &str, start: usize, span_end: usize) -> Option<usize> {
    if start >= span_end {
        return None;
    }

    let mut end = start;
    for (offset, ch) in text[start..span_end].char_indices() {
        if ch.is_ascii_alphanumeric() || ch == '_' {
            end = start + offset + ch.len_utf8();
        } else {
            break;
        }
    }

    if end == start {
        return None;
    }

    match text.get(end..end + 1) {
        Some("?") | Some("#") => Some(end),
        None if end == span_end => Some(end),
        _ => None,
    }
}

fn next_char_boundary(text: &str, index: usize) -> usize {
    text[index..]
        .chars()
        .next()
        .map(|ch| index + ch.len_utf8())
        .unwrap_or(text.len())
}

pub(super) fn path_runs(
    text: &str,
    mut emit: impl FnMut(std::ops::Range<usize>, Option<SegmentKind>),
) {
    use crate::infrastructure::is_windows_known_folder_segment;
    let mut segment_start = 0;
    for (index, ch) in text.char_indices() {
        if matches!(ch, '\\' | '/') {
            if segment_start < index {
                let segment = &text[segment_start..index];
                emit(
                    segment_start..index,
                    is_windows_known_folder_segment(segment).then_some(SegmentKind::Domain),
                );
            }
            emit(index..index + ch.len_utf8(), Some(SegmentKind::Slash));
            segment_start = index + ch.len_utf8();
        }
    }

    if segment_start < text.len() {
        let segment = &text[segment_start..];
        emit(
            segment_start..text.len(),
            is_windows_known_folder_segment(segment).then_some(SegmentKind::Domain),
        );
    }
}
