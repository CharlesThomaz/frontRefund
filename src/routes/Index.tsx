import { BrowserRouter } from "react-router";
import { AuthRoutes } from "./AuthRoutes";
import { EmployeeRoutes } from "./EmployeeRoutes";
import { ManagerRoutes } from "./ManagerRoutes";
import { Loading } from "../components/Loading";

import { UseAuth } from "../hooks/UseAuth";





export function Routes() {

    const { session, isLoading } = UseAuth()



    function Route() {
        switch (session?.user.role) {
            case "employee":
                return <EmployeeRoutes />

                break;
            case "manager":
                return <ManagerRoutes />

                break;


            default:
                return <AuthRoutes />

                break;
        }
    }

    if (isLoading) {
        return <Loading />
    }
    return (
        <BrowserRouter>
            <Route />
        </BrowserRouter>)


}