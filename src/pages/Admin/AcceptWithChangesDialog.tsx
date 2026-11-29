import { useState } from 'react';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    FormControlLabel,
    FormLabel,
    Radio,
    RadioGroup,
    Stack,
    TextField,
} from '@mui/material';
import { GENDER_OPTIONS } from '../../lib/genders';
import { genderType, reportGroupType } from '../../types';

/** « Accepter en modifiant » : l'admin corrige le terme (sans article) et le genre ajoutés. */
function AcceptWithChangesDialog(props: {
    group: reportGroupType;
    isLoading: boolean;
    onClose: () => void;
    onSubmit: (accepted: { term: string; gender: genderType | null }) => void;
}) {
    const isNoun = props.group.word.nature === 'noun';
    const [term, setTerm] = useState(props.group.term);
    const [gender, setGender] = useState<genderType | null>(props.group.key.gender);
    const isValid = term.trim().length > 0 && (!isNoun || !!gender);

    return (
        <Dialog
            open
            onClose={props.onClose}
            aria-labelledby="accept-with-changes-title"
            maxWidth="xs"
            fullWidth
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    if (isValid) {
                        props.onSubmit({ term: term.trim(), gender: isNoun ? gender : null });
                    }
                }}
            >
                <DialogTitle id="accept-with-changes-title">Accepter en modifiant</DialogTitle>
                <DialogContent>
                    <Stack spacing={4} sx={{ pt: 2 }}>
                        <TextField
                            label={isNoun ? 'Terme (sans article)' : 'Terme'}
                            value={term}
                            autoFocus
                            onChange={(event) => setTerm(event.target.value)}
                            slotProps={{ htmlInput: { lang: props.group.answerLanguage } }}
                        />
                        {isNoun && (
                            <FormControl required>
                                <FormLabel id="accept-gender-label">Genre</FormLabel>
                                <RadioGroup
                                    row
                                    aria-labelledby="accept-gender-label"
                                    value={gender ?? ''}
                                    onChange={(event) =>
                                        setGender(event.target.value as genderType)
                                    }
                                >
                                    {GENDER_OPTIONS[props.group.answerLanguage].map((option) => (
                                        <FormControlLabel
                                            key={option.gender}
                                            value={option.gender}
                                            control={<Radio />}
                                            label={option.label}
                                        />
                                    ))}
                                </RadioGroup>
                            </FormControl>
                        )}
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ px: 6, pb: 6 }}>
                    <Button onClick={props.onClose}>Annuler</Button>
                    <Button
                        type="submit"
                        variant="contained"
                        loading={props.isLoading}
                        disabled={!isValid}
                    >
                        Accepter
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}

export { AcceptWithChangesDialog };
