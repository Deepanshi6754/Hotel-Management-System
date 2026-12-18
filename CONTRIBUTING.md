# Contributing to HotelEase

1. Fork or branch from the main repository.
2. Keep frontend and backend changes modular:
   - Backend business logic belongs in `backend/src/services/`, with thin controllers in `backend/src/controllers/` and Joi schemas in `backend/src/validations/`.
   - Frontend state belongs in domain Redux slices (`frontend/src/redux/`) and reusable UI primitives in `frontend/src/components/common/`.
3. Never commit `.env` files, credentials, or real database URIs.
4. Preserve server-side `hotelId` tenant isolation and `requirePermission` checks on all new endpoints.
5. Run `npm --prefix frontend run build` and verify backend/E2E checks before opening a pull request.
