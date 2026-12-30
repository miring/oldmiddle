import { useState } from 'react'
import check from '../../assets/icons/check.svg'
import { Button } from '../../components/ui/Button/Button'
import { Checkbox } from '../../components/ui/Checkbox/Checkbox'
import { ConsentGroup } from '../../components/ui/ConsentGroup/ConsentGroup'
import { Notice } from '../../components/ui/Diary/Notice'
import { FieldMessage } from '../../components/ui/FieldMessage/FieldMessage'
import { RadioOption } from '../../components/ui/RadioOption/RadioOption'
import { SelectField } from '../../components/ui/SelectField/SelectField'
import { TextField } from '../../components/ui/TextField/TextField'
import { MATCHING_COPY } from '../../config/matchingCopy'
import { SIGNUP_COPY } from '../../config/signupCopy'
import { BAND_KEYS, DAY_KEYS } from '../matching/myInfoTypes'
import { REGIONS } from '../preregister/preregisterOptions'
import { setSignupAnswer, setSignupPhoto, updateSignup, useSignupDraft } from './signupDraft'
import { ageRange, CONSENTS, HEADLINE_MAX, list, MAX_AGE, MIN_AGE, SENTENCE_MAX, SMOKING_OPTIONS, text, type SignupStep } from './signupSteps'
import styles from './Signup.module.css'

const c = SIGNUP_COPY
const clamp = (value: string, max: number) => Array.from(value).slice(0, max).join('')
const toggled = (values: string[], value: string, checked: boolean) => (checked ? [...values, value] : values.filter((item) => item !== value))

type FieldProps = { step: SignupStep; labelledBy: string; describedBy?: string }

/** 질문 하나의 입력 부분. 고르는 질문은 공통, 나머지는 id로 나눕니다 */
export function SignupFields({ step, labelledBy, describedBy }: FieldProps) {
  const draft = useSignupDraft()

  if (step.kind === 'single') {
    return (
      <div role="radiogroup" aria-labelledby={labelledBy} aria-describedby={describedBy} className="flex flex-col gap-3">
        {step.options.map((option) => (
          <RadioOption
            key={option.value}
            name={step.id}
            value={option.value}
            label={option.label}
            checked={text(draft, step.id) === option.value}
            onChange={(value) => setSignupAnswer(step.id, value)}
          />
        ))}
      </div>
    )
  }

  if (step.kind === 'multi') {
    const values = list(draft, step.id)
    const change = (value: string, checked: boolean) => {
      if (checked && step.max && values.length >= step.max) return // 정해진 수를 넘게 고르지 않음
      if (checked && value === step.exclusive) return setSignupAnswer(step.id, [value])
      setSignupAnswer(step.id, toggled(values.filter((item) => item !== step.exclusive), value, checked))
    }
    return (
      <div role="group" aria-labelledby={labelledBy} aria-describedby={describedBy} className="flex flex-col gap-3">
        {step.max && (
          <p className={styles.count} aria-live="polite">
            {values.length} / {step.max}
          </p>
        )}
        <div className={`${styles.box} grid gap-x-4 px-4 py-2 ${step.max ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {step.options.map((option) => (
            <Checkbox key={option.value} checked={values.includes(option.value)} onChange={(checked) => change(option.value, checked)}>
              {option.label}
            </Checkbox>
          ))}
        </div>
      </div>
    )
  }

  switch (step.id) {
    case 'agree':
      return <AgreeField />
    case 'verify':
      return <VerifyField />
    case 'email':
      return (
        <TextField
          label={c.email.label}
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={c.email.placeholder}
          hint={c.email.hint}
          value={text(draft, 'email')}
          onChange={(value) => setSignupAnswer('email', value)}
        />
      )
    case 'region':
      return <RegionField />
    case 'availability':
      return <AvailabilityField />
    case 'headline':
      return (
        <TextField
          label={c.headline.label}
          placeholder={c.headline.placeholder}
          hint={c.headline.hint(Array.from(text(draft, 'headline')).length, HEADLINE_MAX)}
          value={text(draft, 'headline')}
          onChange={(value) => setSignupAnswer('headline', clamp(value, HEADLINE_MAX))}
        />
      )
    case 'sentences':
      return (
        <div className="flex flex-col gap-6">
          {c.sentences.map((sentence, index) => (
            <TextField
              key={sentence.label}
              label={sentence.label}
              placeholder={sentence.placeholder}
              value={text(draft, `sentence${index}`)}
              onChange={(value) => setSignupAnswer(`sentence${index}`, clamp(value, SENTENCE_MAX))}
            />
          ))}
        </div>
      )
    case 'photos':
      return <PhotosField />
    case 'ageRange':
      return <AgeRangeField />
    case 'smoking':
      return (
        <div className="flex flex-col gap-7">
          {(['smoking', 'partnerSmoking'] as const).map((id) => (
            <fieldset key={id} aria-describedby={describedBy}>
              <legend className={`${styles.legend} mb-2.5`}>{id === 'smoking' ? c.smoking.me : c.smoking.partner}</legend>
              <div className="flex flex-col gap-3">
                {SMOKING_OPTIONS[id].map((option) => (
                  <RadioOption
                    key={option.value}
                    name={id}
                    value={option.value}
                    label={option.label}
                    checked={text(draft, id) === option.value}
                    onChange={(value) => setSignupAnswer(id, value)}
                  />
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      )
    default:
      return null
  }
}

function AgreeField() {
  const { consents } = useSignupDraft()
  const details: Record<string, string | undefined> = { pledge: c.agree.pledgeDetail, terms: c.agree.draftDetail, privacy: c.agree.draftDetail }
  return (
    <ConsentGroup
      allLabel={c.agree.all}
      items={CONSENTS.map((item) => ({ ...item, details: details[item.id] && <p className={styles.note}>{details[item.id]}</p> }))}
      values={consents}
      onChange={(next) => updateSignup({ consents: next })}
      agreeLabel={c.agree.agreeAndClose}
      closeLabel={c.agree.close}
    />
  )
}

/**
 * 본인인증. TODO(본인인증 업체 계약 뒤): 버튼이 인증 창을 열고, 서버가 확인한 생년월일로 만 나이를 정하게 합니다.
 * 이 화면은 미리보기 환경에서만 열리므로 지금은 결과를 골라 다음으로 넘어갑니다.
 */
function VerifyField() {
  const { verifiedAge } = useSignupDraft()
  const [opened, setOpened] = useState(false)

  if (verifiedAge !== null && verifiedAge >= MIN_AGE) return <Notice icon={check}>{c.verify.done}</Notice>
  return (
    <div className="flex flex-col gap-4" aria-live="polite">
      {verifiedAge !== null && <p className={styles.note}>{c.verify.under45}</p>}
      {opened ? (
        <div className={`${styles.preview} flex flex-col gap-3 p-4`}>
          <p className={styles.note}>{c.verify.previewNote}</p>
          <Button variant="outline" onClick={() => updateSignup({ verifiedAge: 54 })}>
            {c.verify.previewOver45}
          </Button>
          <Button variant="secondary" onClick={() => updateSignup({ verifiedAge: 40 })}>
            {c.verify.previewUnder45}
          </Button>
        </div>
      ) : (
        <Button variant="outline" onClick={() => setOpened(true)}>
          {c.verify.button}
        </Button>
      )}
    </div>
  )
}

function RegionField() {
  const draft = useSignupDraft()
  const province = REGIONS.find((region) => region.code === text(draft, 'province'))
  const changeProvince = (code: string) => {
    const region = REGIONS.find((item) => item.code === code)
    // 세종처럼 시·군·구가 없는 곳은 시·도 코드를 그대로 씀 (사전 신청과 같은 규칙)
    updateSignup({ answers: { ...draft.answers, province: code, district: region?.districts.length === 0 ? code : '' } })
  }
  return (
    <div className="flex flex-col gap-5">
      <SelectField
        label={c.region.province}
        name="province"
        value={text(draft, 'province')}
        placeholder={c.region.province}
        options={REGIONS.map(({ code, name }) => ({ value: code, label: name }))}
        onChange={changeProvince}
      />
      {province?.districts.length !== 0 && (
        <SelectField
          label={c.region.district}
          name="district"
          value={text(draft, 'district')}
          placeholder={c.region.district}
          disabled={!province}
          options={(province?.districts ?? []).map(({ code, name }) => ({ value: code, label: name }))}
          onChange={(code) => setSignupAnswer('district', code)}
        />
      )}
    </div>
  )
}

function AvailabilityField() {
  const draft = useSignupDraft()
  const copy = MATCHING_COPY.myInfo.availability
  const days = list(draft, 'days')
  const bands = list(draft, 'bands')
  return (
    <div className="flex flex-col gap-6">
      <fieldset>
        <legend className={`${styles.legend} mb-2.5`}>{c.availability.days}</legend>
        <div className={`${styles.box} grid grid-cols-2 gap-x-4 px-4 py-2`}>
          {DAY_KEYS.map((day) => (
            <Checkbox key={day} checked={days.includes(day)} onChange={(checked) => setSignupAnswer('days', toggled(days, day, checked))}>
              {copy.dayLabel(copy.days[day])}
            </Checkbox>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className={`${styles.legend} mb-2.5`}>{c.availability.bands}</legend>
        <div className={`${styles.box} flex flex-col px-4 py-2`}>
          {BAND_KEYS.map((band) => (
            <Checkbox key={band} checked={bands.includes(band)} onChange={(checked) => setSignupAnswer('bands', toggled(bands, band, checked))}>
              {copy.bands[band]}
            </Checkbox>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

function PhotosField() {
  const { photos, photoPledge, skipped } = useSignupDraft()
  const [fileError, setFileError] = useState<string | null>(null)
  const pick = (index: number, file: File | undefined) => {
    if (!file) return
    const valid = file.type.startsWith('image/')
    setFileError(valid ? null : c.errors.photoFile)
    if (!valid) return
    setSignupPhoto(index, file)
    updateSignup({ skipped: skipped.filter((id) => id !== 'photos'), photoPledge: false })
  }

  return (
    <div className="flex flex-col gap-5">
      <ul className={`${styles.guide} flex flex-col gap-1`}>
        {c.photos.guide.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <div className="grid grid-cols-1 gap-4 min-[360px]:grid-cols-2">
        {photos.map((photo, index) => {
          const label = index === 0 ? c.photos.face : c.photos.daily
          const name = index === 0 ? label : `${label} ${index}`
          return (
            <div key={index} className={`flex flex-col gap-2 ${index === 0 ? 'col-span-full' : ''}`}>
              <p className={styles.legend}>{label}</p>
              {photo ? (
                <>
                  <img src={photo.url} alt={name} className={`${styles.photo} w-full object-cover`} />
                  <Button variant="secondary" aria-label={c.photos.removeFor(name)} onClick={() => setSignupPhoto(index, null)}>
                    {c.photos.remove}
                  </Button>
                </>
              ) : (
                <label className={`${styles.photo} ${styles.photoEmpty} flex items-center justify-center`}>
                  {/* 같은 파일을 지웠다가 다시 골라도 바뀌도록 값을 비움 */}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    aria-label={c.photos.addFor(name)}
                    onChange={(event) => {
                      pick(index, event.target.files?.[0])
                      event.target.value = ''
                    }}
                  />
                  {c.photos.add}
                </label>
              )}
            </div>
          )
        })}
      </div>
      <FieldMessage id="signup-photo-file" error={fileError} />
      {photos.some(Boolean) && (
        <Checkbox checked={photoPledge} onChange={(checked) => updateSignup({ photoPledge: checked })}>
          {c.photos.pledge}
        </Checkbox>
      )}
    </div>
  )
}

function AgeRangeField() {
  const draft = useSignupDraft()
  const [min, max] = ageRange(draft)
  const ages = Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => ({ value: String(MIN_AGE + i), label: c.ageRange.unit(MIN_AGE + i) }))
  return (
    <div className="grid grid-cols-2 gap-3">
      <SelectField label={c.ageRange.min} name="ageMin" value={String(min)} placeholder="" options={ages} onChange={(value) => setSignupAnswer('ageMin', value)} />
      <SelectField label={c.ageRange.max} name="ageMax" value={String(max)} placeholder="" options={ages} onChange={(value) => setSignupAnswer('ageMax', value)} />
    </div>
  )
}
