<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreReportRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'reported_profile_url' => ['required', 'url', 'starts_with:https://www.linkedin.com/'],
            'reported_name' => ['required', 'string', 'max:255'],
            'message_excerpt' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
            'reporter_identifier' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * Get custom error messages for validation rules.
     */
    public function messages(): array
    {
        return [
            'reported_profile_url.starts_with' => 'Must be a valid LinkedIn URL.',
        ];
    }
}
